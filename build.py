import pathlib
src = pathlib.Path(__file__).parent/'src'
order = ['data-music.js','data-logic.js','data-el-probs.js','data-el.js','logic-engine.js','app-core.js','app-listen.js','app-music.js','app-logic.js','app-ear.js','app-eq.js','app-par.js','app-el.js','app-home.js']
js = '\n'.join((src/f).read_text() for f in order)
html = (src/'index.template.html').read_text()
html = html.replace('/*CSS*/', (src/'style.css').read_text()).replace('/*JS*/', js.replace('</script>', '<\\/script>'))
out = pathlib.Path(__file__).parent/'dist'/'index.html'
out.parent.mkdir(exist_ok=True); out.write_text(html)
print(out, len(html)//1024, 'KB')
