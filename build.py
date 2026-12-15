# Builds index.html from src.html by inlining plates.js
src = open('src.html').read()
plates = open('plates.js').read()
open('index.html', 'w').write(src.replace('/*PLATES*/', plates))
print('built index.html')
