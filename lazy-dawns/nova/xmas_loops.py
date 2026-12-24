"""Precalcula los ciclos (3 s @20 fps) del árbol: luces y estrella; base estática con regalos. Escala de mundo 0.8."""
import os, sys
from PIL import Image
import xmas_tree as X
O = '../build/xmas/loops/'; os.makedirs(O, exist_ok=True); SC = 0.8; MT = 260
def build():
    base = X._cache.get('base') or X.build_decor(X.build_static()); X._cache['base'] = base
    cv = Image.new('RGBA', (X.W, X.H + 280 + MT), (0, 0, 0, 0)); cv.alpha_composite(base, (0, MT)); cv.alpha_composite(X.gifts().crop((100, 0, 100 + X.W, 260)), (0, MT + X.H - 40))
    sz = (int(cv.width * SC), int(cv.height * SC)); cv.resize(sz, Image.LANCZOS).save(O + 'base.png')
    for i in range(60):
        t = i / 20.0
        L = Image.new('RGBA', (X.W, X.H + 280 + MT), (0, 0, 0, 0)); L.alpha_composite(X.lights(t), (0, MT)); L.resize(sz, Image.LANCZOS).save(O + f'lights_{i:02d}.png')
        st = X.star_topper(t); st.resize((int(500 * SC), int(500 * SC)), Image.LANCZOS).save(O + f'star_{i:02d}.png')
    print('loops ok', sz, 'star offset', ((X.W // 2 - 250) * SC, (X.TOP - 250 + 40 + MT) * SC), 'trunk bottom', (X.BASE + 120 + MT) * SC)
if __name__ == '__main__': build()
