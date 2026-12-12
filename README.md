# Questions as Codes

Project website for *Questions as Codes: Correcting Multimodal Reasoning at Test Time* (AAAI 2027).

[Website](https://questions-as-codes.github.io/) · [Results](https://questions-as-codes.github.io/#results) · [Paper](https://openreview.net/forum?id=9WyoiiXwzI) · [Research repository](https://github.com/ColinChan1366/Questions-as-Codes)

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [localhost](http://127.0.0.1:8000/).

## Project page

The [opening figure](https://questions-as-codes.github.io/#projection) in `projection.js` illustrates Eq. 6. The observation and three codewords stay fixed as the assumed error correlation changes. Height is proportional to `exp(−min E / 2)`. The coordinates are illustrative. The measurements below the cover compare self-consistency and QCV at five calls to frozen Qwen2.5-VL-7B, as reported in [Table 3](https://questions-as-codes.github.io/#tab-geom).

The worked example in `assets/riverside.svg` illustrates the counting constraint from Figure 3. The **interactive demo** uses two probabilities and two feasible endpoints with equal weights. It demonstrates how a check can change a prediction. The reported experiment values come from the tables in `index.html`, which also supply the [comparison chart](https://questions-as-codes.github.io/#results).

The video and English captions are in `assets/`. The equations use native MathML. Inter and Newsreader are served locally with their SIL Open Font Licenses in `assets/fonts/`. Keep the citation in `questions-as-codes.bib` in sync with the visible BibTeX.

## Deployment

GitHub Pages publishes the root of the `main` branch. The site uses static files and has no build step. The original page and its assets come from [Questions-as-Codes](https://github.com/ColinChan1366/Questions-as-Codes/tree/f1ae5d1934e948ffc9b59f809447f611eb0cc125/docs). See [LICENSE](LICENSE).
