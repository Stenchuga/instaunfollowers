import sys, pathlib
d = pathlib.Path(__file__).parent
h = (d/'src/harness.js').read_text(); sc = (d/'src/scene.js').read_text(); so = (d/'src/sound.js').read_text()
for src, out in [('storyboard.src.html', 'storyboard.html'), ('explainer.src.html', 'explainer.html')]:
    p = d/src
    if not p.exists(): continue
    t = p.read_text().replace('/*@@HARNESS@@*/', h).replace('/*@@SCENE@@*/', sc).replace('/*@@SOUND@@*/', so)
    (d/out).write_text(t); print('built', out)
