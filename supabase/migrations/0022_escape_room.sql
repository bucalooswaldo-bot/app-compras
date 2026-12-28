-- Competición de escape room. Todo vive en el esquema escape_room; en public solo hay 6 funciones escape_*.
-- Para borrarlo entero:
--   drop function public.escape_estado(text), public.escape_entrar(text,text), public.escape_empezar(text,int),
--     public.escape_resolver(text,int), public.escape_pista(text,int), public.escape_org(text,text,text,text);
--   drop schema escape_room cascade;
create schema escape_room;
revoke all on schema escape_room from public;

create table escape_room.competiciones(
  id bigint generated always as identity primary key,
  org text not null,                       -- clave del enlace de quien organiza
  cerrada boolean not null default false,
  creada timestamptz not null default now());
create index on escape_room.competiciones(org, id desc);

create table escape_room.jugadores(
  id bigint generated always as identity primary key,
  token text not null unique default substr(replace(gen_random_uuid()::text,'-',''),1,12),
  comp bigint not null references escape_room.competiciones on delete cascade,
  invitado text check (char_length(invitado) <= 24),   -- a quién se le manda el enlace
  nombre text check (char_length(nombre) between 1 and 24),
  mensaje text check (char_length(mensaje) <= 160),    -- último mensaje del anfitrión
  mensaje_n int not null default 0);
create unique index on escape_room.jugadores(comp, lower(nombre));

create table escape_room.partidas(         -- una fila por jugador e historia empezada
  jugador bigint not null references escape_room.jugadores on delete cascade,
  sala int not null check (sala between 1 and 3),
  empezada timestamptz not null default now(),
  resuelta timestamptz,
  pistas int not null default 0,
  primary key(jugador, sala));
alter table escape_room.competiciones enable row level security;
alter table escape_room.jugadores enable row level security;
alter table escape_room.partidas enable row level security;

-- segundos gastados en una historia: un minuto más por pista, con tope de 20 minutos
create function escape_room.gastado(p escape_room.partidas) returns int language sql stable set search_path='' as
$$ select least(1200, floor(extract(epoch from coalesce(p.resuelta,now())-p.empezada))::int + 60*p.pistas) $$;
create function escape_room.fin(p escape_room.partidas) returns boolean language sql stable set search_path='' as
$$ select p.resuelta is not null or escape_room.gastado(p)>=1200 $$;
create function escape_room.acabado(j bigint) returns boolean language sql stable set search_path='' as
$$ select exists(select 1 from escape_room.partidas p where p.jugador=j and p.sala=3 and escape_room.fin(p)) $$;

-- Más historias resueltas primero y, a igualdad, menos tiempo sumado (sin resolver = 20 minutos).
-- Devuelve null mientras falte alguien por acabar.
create function escape_room.clasificacion(c bigint) returns jsonb language sql stable set search_path='' as $$
  select case when (select cerrada from escape_room.competiciones where id=c)
      or not exists(select 1 from escape_room.jugadores j where j.comp=c and not escape_room.acabado(j.id))
    then (select coalesce(jsonb_agg(to_jsonb(r) order by r.puesto, r.nombre),'[]') from (
      select rank() over(order by t.salas desc, t.tiempo) puesto, t.* from (
        select j.nombre, count(p.resuelta) salas, (1200*(3-count(p.resuelta)) + coalesce(sum(escape_room.gastado(p)) filter(where p.resuelta is not null),0))::int tiempo, sum(p.pistas) pistas
        from escape_room.jugadores j join escape_room.partidas p on p.jugador=j.id where j.comp=c group by j.id) t) r) end $$;

create function public.escape_estado(p_token text) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('nombre',j.nombre,'invitado',j.invitado,'mensaje',j.mensaje,'mensaje_n',j.mensaje_n,'cerrada',c.cerrada,'acabado',escape_room.acabado(j.id) or c.cerrada,
    'salas',(select coalesce(jsonb_agg(jsonb_build_object('n',p.sala,'gastado',escape_room.gastado(p),'pistas',p.pistas,
       'resuelta',p.resuelta is not null,'fin',escape_room.fin(p),'id',extract(epoch from p.empezada)) order by p.sala),'[]')
       from escape_room.partidas p where p.jugador=j.id),
    'total',(select count(*) from escape_room.jugadores x where x.comp=c.id),
    'acabados',(select count(*) from escape_room.jugadores x where x.comp=c.id and escape_room.acabado(x.id)),
    'ranking',escape_room.clasificacion(c.id))
  from escape_room.jugadores j join escape_room.competiciones c on c.id=j.comp where j.token=p_token $$;

create function public.escape_entrar(p_token text, p_nombre text) returns jsonb language plpgsql security definer set search_path='' as $$
declare n text := btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g'));
begin
  if char_length(n) not between 1 and 24 then raise exception 'nombre_invalido'; end if;
  begin
    update escape_room.jugadores set nombre=n where token=p_token and nombre is null;
  exception when unique_violation then raise exception 'nombre_repetido'; end;
  return public.escape_estado(p_token);
end $$;

create function public.escape_empezar(p_token text, p_sala int) returns jsonb language plpgsql security definer set search_path='' as $$
begin
  insert into escape_room.partidas(jugador,sala)
    select j.id,p_sala from escape_room.jugadores j join escape_room.competiciones c on c.id=j.comp
    where j.token=p_token and j.nombre is not null and not c.cerrada and p_sala between 1 and 3
      and (p_sala=1 or exists(select 1 from escape_room.partidas p where p.jugador=j.id and p.sala=p_sala-1 and escape_room.fin(p)))
    on conflict do nothing;
  return public.escape_estado(p_token);
end $$;

create function public.escape_resolver(p_token text, p_sala int) returns jsonb language plpgsql security definer set search_path='' as $$
begin
  update escape_room.partidas p set resuelta=now() from escape_room.jugadores j, escape_room.competiciones c
    where j.token=p_token and p.jugador=j.id and p.sala=p_sala and c.id=j.comp and not c.cerrada and not escape_room.fin(p);
  return public.escape_estado(p_token);
end $$;

create function public.escape_pista(p_token text, p_sala int) returns jsonb language plpgsql security definer set search_path='' as $$
begin
  update escape_room.partidas p set pistas=p.pistas+1 from escape_room.jugadores j, escape_room.competiciones c
    where j.token=p_token and p.jugador=j.id and p.sala=p_sala and c.id=j.comp and not c.cerrada and not escape_room.fin(p);
  return public.escape_estado(p_token);
end $$;

-- Panel de quien organiza. p_accion: ver, anadir, quitar, reiniciar, mensaje, cerrar, abrir, nueva
create function public.escape_org(p_org text, p_accion text default 'ver', p_valor text default null, p_texto text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare c escape_room.competiciones; n int; nueva bigint;
begin
  select * into c from escape_room.competiciones where org=p_org order by id desc limit 1 for update;
  if c.id is null then return null; end if;
  select count(*) into n from escape_room.jugadores where comp=c.id;
  if p_accion='anadir' and n<50 and not c.cerrada then insert into escape_room.jugadores(comp,invitado) values(c.id,nullif(left(btrim(p_texto),24),''));
  elsif p_accion='quitar' then delete from escape_room.jugadores j where j.comp=c.id and j.token=p_valor
    and not exists(select 1 from escape_room.partidas p where p.jugador=j.id);
  elsif p_accion='reiniciar' then
    delete from escape_room.partidas p using escape_room.jugadores j where j.comp=c.id and j.token=p_valor and p.jugador=j.id;
    update escape_room.jugadores set nombre=null where comp=c.id and token=p_valor;
  elsif p_accion='mensaje' then update escape_room.jugadores set mensaje=left(btrim(p_texto),160), mensaje_n=mensaje_n+1
    where comp=c.id and (token=p_valor or p_valor is null) and btrim(p_texto)<>'';
  elsif p_accion in('cerrar','abrir') then update escape_room.competiciones set cerrada=(p_accion='cerrar') where id=c.id;
  elsif p_accion='nueva' then
    insert into escape_room.competiciones(org) values(p_org) returning id into nueva;
    insert into escape_room.jugadores(comp,invitado) select nueva,invitado from escape_room.jugadores where comp=c.id order by id;
    c.id:=nueva;
  end if;
  return (select jsonb_build_object('cerrada',k.cerrada,'ranking',escape_room.clasificacion(k.id),
    'jugadores',(select coalesce(jsonb_agg(jsonb_build_object('token',j.token,'nombre',j.nombre,'invitado',j.invitado,'acabado',escape_room.acabado(j.id),
       'salas',(select coalesce(jsonb_agg(jsonb_build_object('n',p.sala,'gastado',escape_room.gastado(p),'pistas',p.pistas,
         'resuelta',p.resuelta is not null,'fin',escape_room.fin(p)) order by p.sala),'[]') from escape_room.partidas p where p.jugador=j.id)) order by j.id),'[]')
       from escape_room.jugadores j where j.comp=k.id)) from escape_room.competiciones k where k.id=c.id);
end $$;

revoke all on all functions in schema escape_room from public;
revoke all on function public.escape_estado(text), public.escape_entrar(text,text), public.escape_empezar(text,int), public.escape_resolver(text,int), public.escape_pista(text,int), public.escape_org(text,text,text,text) from public;
grant execute on function public.escape_estado(text), public.escape_entrar(text,text), public.escape_empezar(text,int), public.escape_resolver(text,int), public.escape_pista(text,int), public.escape_org(text,text,text,text) to anon, authenticated;
