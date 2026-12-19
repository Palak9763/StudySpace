import base64,json,pathlib,mimetypes,shutil
pathlib.Path('dist/server').mkdir(parents=True, exist_ok=True)
P=pathlib.Path
shutil.copytree('.openai','dist/.openai',dirs_exist_ok=True)
assets={'/'+f.name:[mimetypes.guess_type(f.name)[0],base64.b64encode(f.read_bytes()).decode()] for f in P('src').iterdir()}
P('dist/server/index.js').write_text('const assets='+json.dumps(assets)+';\n'+P('worker.js').read_text())
