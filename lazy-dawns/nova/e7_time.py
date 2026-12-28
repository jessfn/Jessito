import json, numpy as np
OLD={'n0':.5,'l0':7.487,'h0':9.953,'h1':17.724,'l1':21.289,'h2':27.673,'h3':34.451,'n1':39.605,'l2':43.588,'h4':49.086,'n2':54.528,'m0':61.537,'h5':65.102,'m1':66.238,'l3':71.292,'h6':72.528,'n3':76.293}
_d=json.load(open('../audio_e7/lines.json')); _by={l['id']:l for l in _d['lines']}
_xs=[0.0]+[OLD[k] for k in OLD]+[86.11]; _ys=[0.0]+[_by[k]['start'] for k in OLD]+[_d['total']-0.3]
def remap(t): return float(np.interp(t,_xs,_ys))
