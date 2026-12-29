import sys, pathlib
d = pathlib.Path(__file__).parent
h = (d/'src/harness.js').read_text(); sc = (d/'src/scene.js').read_text(); so = (d/'src/sound.js').read_text()
sc2 = (d/'src/scene2.js').read_text(); sc3 = (d/'src/scene3.js').read_text()
for src, out in [('storyboard.src.html', 'storyboard.html'), ('explainer.src.html', 'explainer.html'),
                 ('storyboard2.src.html', 'storyboard2.html'), ('explainer2.src.html', 'explainer2.html'), ('explainer3.src.html', 'explainer3.html')]:
    p = d/src
    if not p.exists(): continue
    t = p.read_text().replace('/*@@HARNESS@@*/', h).replace('/*@@SCENE2@@*/', sc2).replace('/*@@SCENE3@@*/', sc3).replace('/*@@SCENE@@*/', sc).replace('/*@@SOUND@@*/', so)
    (d/out).write_text(t); print('built', out)
