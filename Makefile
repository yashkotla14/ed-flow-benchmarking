data:
	.venv/bin/python pipeline/fetch.py
	.venv/bin/python pipeline/extract.py
	.venv/bin/python pipeline/build.py
check: data
	.venv/bin/python pipeline/check.py
	npm run lint
	npm run build
	npm test

walkthrough:
	node pipeline/walkthrough.mjs
	ffmpeg -loglevel error -y -framerate 1/9 -start_number 1 -i test-results/film/%d.png -vf fps=24 -t 90 -pix_fmt yuv420p -c:v libx264 -preset fast -movflags +faststart walkthrough.mp4
