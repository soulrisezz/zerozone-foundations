# Build the standalone journal manuscripts

The English and Korean sources are independent AMS-LaTeX files. They have no private document dependency or separate source input.

With TeX Live including AMS-LaTeX, fontspec, xeCJK, Latin Modern OTF fonts and Noto Serif CJK KR / Noto Sans CJK KR installed, run twice for each source from this directory:

    xelatex -interaction=nonstopmode -halt-on-error Boundary_Coupled_Fourier_EN.tex
    xelatex -interaction=nonstopmode -halt-on-error Boundary_Coupled_Fourier_KO.tex

The supplied PDFs were compiled using Tectonic 0.17.0 (XeTeX engine), from the identical sources. A cached Tectonic bundle used for this build lacked two Latin Modern OTF fonts. The build staging directory received copies of lmroman10-bolditalic.otf and lmromancaps10-regular.otf from the installed Latin Modern package under /usr/share/texmf/fonts/opentype/public/lm. For an equivalent cached build, ensure these standard fonts are installed/searchable or copy them into the build directory. Example:

    tectonic -X compile Boundary_Coupled_Fourier_EN.tex
    tectonic -X compile Boundary_Coupled_Fourier_KO.tex

The mathematical source is self-contained apart from the standard public results explicitly cited and computational certificates reproduced in the accompanying materials. We did not test the build on a fresh TeX installation. The Korean and English structured statements and proofs have the same mathematical content.
