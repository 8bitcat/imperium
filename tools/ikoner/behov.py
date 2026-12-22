"""Vilka tecken i spelets texter saknar ikon? python behov.py"""
import re, glob, os, importlib, collections, sys
sys.stdout.reconfigure(encoding='utf8')
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def dec(t):
    t = re.sub(r'\\u\{([0-9A-Fa-f]+)\}', lambda m: chr(int(m[1], 16)), t)
    t = re.sub(r'\\u(d[89ab][0-9a-f]{2})\\u(d[c-f][0-9a-f]{2})', lambda m: chr(0x10000 + ((int(m[1], 16) - 0xd800) << 10) + int(m[2], 16) - 0xdc00), t, flags=re.I)
    t = re.sub(r'\\u(2[0-9A-Fa-f]{3})', lambda m: chr(int(m[1], 16)), t)
    t = re.sub(r'&#(\d+);', lambda m: chr(int(m[1])), t)
    return re.sub(r'&#x([0-9a-fA-F]+);', lambda m: chr(int(m[1], 16)), t)
rx = re.compile('[\U0001F000-\U0001FAFF\u2190-\u21FF\u2300-\u27BF\u2900-\u29FF\u2B00-\u2BFF\u2100-\u214F\u24B6-\u24FF]')
def behov():
    C = collections.Counter()
    for f in glob.glob(ROT + '/v4/js/**/*.js', recursive=True) + [ROT + '/v4/index.html'] + glob.glob(ROT + '/app/www-app/*.js') + glob.glob(ROT + '/app/www-app/*.css'):
        for m in rx.findall(dec(open(f, encoding='utf8').read())): C[m] += 1
    return C
def ikoner():
    I = {}
    for m in ['data1', 'data2', 'data3', 'data4', 'data5']:
        try: mod = importlib.import_module(m); I.update(mod.I); I.update(getattr(mod, 'M', {}))
        except ModuleNotFoundError: pass
    return I
if __name__ == '__main__':
    I = ikoner(); C = behov()
    print(len(C), 'saknas:', ' '.join(f'{k}{v}' for k, v in C.most_common() if k not in I))
