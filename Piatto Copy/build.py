from pathlib import Path
root=Path(__file__).parent
html=(root/'template.html').read_text()
scripts=['prijzen.js','gerechten.js','variaties.js','planner.js']
# Eén zelfstandig HTML-bestand voor gebruik zonder server.
start=html.index('<script src=')
body=html[:start]
for script in scripts:
 text=(root/script).read_text().replace('</script','<\\/script')
 body+='\n<script>\n'+text+'\n</script>\n'
body+='</html>\n'
(root/'index.html').write_text(body)
