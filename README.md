# Questions as Codes

Project website for *Questions as Codes: Correcting Multimodal Reasoning at Test Time* (AAAI 2027).

[Website](https://questions-as-codes.github.io/) · [Results](https://questions-as-codes.github.io/#results) · [Paper](https://openreview.net/forum?id=9WyoiiXwzI) · [Research repository](https://github.com/ColinChan1366/Questions-as-Codes)

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [localhost](http://127.0.0.1:8000/).

## Project page

The [39-second narrated visual explainer](https://questions-as-codes.github.io/#video) uses the high-resolution street photograph from Figure 3, illustrative echo-chamber votes, spotlight count checks, combination-lock codeword decoding, and the 100-mistake correction comparison from Table 3. It includes English voiceover narration, upbeat sidechain-ducked music, synced sound effects, burned-in subtitles, and a WebVTT caption track. The [2D lab](https://questions-as-codes.github.io/#demo) illustrates the counting example with simulated probabilities and diagonal weights. Its effective budget uses a simplified equal-correlation model. The [reported experiment values](https://questions-as-codes.github.io/#tab-geom) come from Table 3.

The baseline selector reads the Qwen2.5-VL-7B rows of Table 1 directly. Keep the inline BibTeX in sync with `questions-as-codes.bib`.

Inter, Plus Jakarta Sans and JetBrains Mono are bundled with their SIL Open Font Licenses in `assets/fonts`. The local KaTeX 0.16.22 distribution includes the auto-render extension, CSS, WOFF2 fonts and MIT license in `assets/katex`.

## Deployment

GitHub Pages publishes the root of the `main` branch. The site uses static files and has no build step. The original page and its assets come from [Questions-as-Codes](https://github.com/ColinChan1366/Questions-as-Codes/tree/f1ae5d1934e948ffc9b59f809447f611eb0cc125/docs). See [LICENSE](LICENSE).
