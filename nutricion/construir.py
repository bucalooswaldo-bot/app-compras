"""Genera web/nutricion.json a partir de nutricion/alimentos.py y la tabla USDA SR28 (ABBREV.txt).

Uso: python3 nutricion/construir.py RUTA/ABBREV.txt
La tabla USDA SR28 es de dominio público (paquete npm fda-nutrient-database, carpeta data/).
"""
import json, os, sys, unicodedata

sys.path.insert(0, os.path.dirname(__file__))
from alimentos import A, PROPIOS, DENSIDAD  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def leer_usda(ruta):
    t = {}
    for linea in open(ruta, encoding='latin-1'):
        p = [x.strip('~') for x in linea.rstrip('\r\n').split('^')]
        hc = max(0.0, num(p[7]) - num(p[8]))  # la USDA cuenta la fibra dentro de los hidratos; aquí, aparte (como en las etiquetas)
        t[p[0]] = dict(kcal=num(p[3]), prot=num(p[4]), hc=hc, azu=num(p[9]), gra=num(p[5]), sat=num(p[44]),
                       fib=num(p[8]), sal=num(p[15]) * 2.5 / 1000, desc=p[1])
    return t


def clave(n):
    n = unicodedata.normalize('NFD', n.lower())
    return ''.join(c for c in n if unicodedata.category(c) != 'Mn').strip()


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    usda = leer_usda(sys.argv[1])
    alimentos, alias, errores = {}, {}, []
    for nombre, fuente, g_ud, aprov, parecidos in A:
        if isinstance(fuente, dict):
            v = fuente
        elif fuente in PROPIOS:
            v = PROPIOS[fuente]
        elif fuente in usda:
            v = usda[fuente]
        else:
            errores.append(f'{nombre}: fuente {fuente} no encontrada')
            continue
        k = clave(nombre)
        if k in alimentos:
            errores.append(f'{nombre}: repetido')
        fila = [round(v[c], 2) for c in ('kcal', 'prot', 'hc', 'azu', 'gra', 'sat', 'fib', 'sal')]
        fila += [g_ud, DENSIDAD.get(nombre, 1), aprov]
        alimentos[k] = fila
        for p in parecidos:
            alias.setdefault(clave(p), k)
    for a, k in list(alias.items()):
        if a in alimentos:
            del alias[a]  # el nombre propio manda
    if errores:
        sys.exit('\n'.join(errores))
    salida = {
        'campos': ['kcal', 'prot', 'hc', 'azu', 'gra', 'sat', 'fib', 'sal', 'g_ud', 'g_ml', 'aprovechable'],
        'fuente': 'USDA National Nutrient Database for Standard Reference, Release 28 (dominio público) y valores propios aproximados para alimentos de aquí.',
        'alimentos': alimentos,
        'alias': alias,
    }
    ruta = os.path.join(RAIZ, 'web', 'nutricion.json')
    with open(ruta, 'w', encoding='utf-8') as f:
        json.dump(salida, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(alimentos)} alimentos, {len(alias)} nombres parecidos -> {ruta} ({os.path.getsize(ruta)} bytes)')
    if '-v' in sys.argv:
        for nombre, fuente, *_ in A:
            if isinstance(fuente, str) and fuente in usda:
                print(f'{nombre:35} {usda[fuente]["desc"][:60]:60} {usda[fuente]["kcal"]:.0f}')


if __name__ == '__main__':
    main()
