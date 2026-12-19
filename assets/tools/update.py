from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parents[2]
sw=root/'sw.js'
worker=sw.read_text(encoding='utf8').split('\n',1)[1]
catalog={}
for f in sorted(root.rglob('*')):
 p=f.relative_to(root).as_posix()
 if not f.is_file() or p=='sw.js' or not (p in ['index.html','app.js','app.webmanifest','style.css'] or p.startswith(('assets/','tu-vung/','js/'))):continue
 if f.suffix not in ('.html','.css','.js','.png','.webp','.jpg','.webmanifest','.mp3'):continue
 core=int('/' not in p or p.startswith(('assets/icon','js/','tu-vung/')) or (p.startswith('assets/data/') and p!='assets/data/entries.js'))
 catalog[p]=[hashlib.sha256(f.read_bytes()).hexdigest(),f.stat().st_size,core]
sw.write_text('const ASSETS='+json.dumps(catalog,separators=(',',':'))+';\n'+worker,encoding='utf8',newline='\n')
print(len(catalog),'offline files',sum(v[1] for v in catalog.values()))
