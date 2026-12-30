# ICT 0237 · Infraestructures comunes de telecomunicacions

[Obre el web](https://ddelapaz1.github.io/0237_recursos/)

Apunts de l’índex «Recursos didàctics» de 0237 ICT EE10, en català. La portada agrupa els continguts en 13 temes. El cercador admet consultes sense accents. Les pràctiques s’obren dins dels apunts o des de Simuladors.

## Edició i publicació

Web estàtic sense pas de compilació. GitHub Pages publica l’arrel de main. El contingut de cada fitxa és a [contingut.js](contingut.js), amb el títol, la jerarquia i l’HTML. Les imatges són a [media](media) i les pràctiques a [simuladors](simuladors) i [videoporter.html](videoporter.html). Els canvis a Notion no se sincronitzen automàticament.

## Revisió del material

- S’han conservat les numeracions dels temes. La fitxa 5.1 buida remet al contingut de captació terrestre de l’apartat 1.7.1. Les entrades de galeria sense material s’indiquen quan no hi ha una fitxa equivalent.
- 173 imatges originals en WebP i cinc esquemes propis en SVG. Els originals de mesurador i fusió (10.6), eines de fibra (11.1) i les dues imatges externes de satèl·lit (5.2) no s’han pogut descarregar. Els esquemes il·lustren els conceptes del text i no reprodueixen les imatges originals.
- El manual Promax Prodig-5 només constava com a referència. Les presentacions Genially, els vídeos i els models externs requereixen connexió.
- No s’hi inclouen les bases de dades d’alumnat, les qualificacions ni la planificació docent.

## Aspecte visual

- La portada i la capçalera dels temes mostren un edifici seccionat en 3D, definit a [escena.js](escena.js). `VIEWS` indica on mira la càmera en cada tema, quina etiqueta surt i quines xarxes porten senyal. Si el navegador no té WebGL, el web funciona igual sense l’escena.
- Els estils són a [estil.css](estil.css). Cada bloc de temes té un color del codi de fibra TIA-598, assignat a `grounds` dins de [web.js](web.js).
- [three.min.js](three.min.js) és un paquet reduït de three.js 0.188 amb només les classes que fa servir l’escena.
- Les miniatures de [simuladors/mini](simuladors/mini) són l’estat inicial de cada pràctica. Cal refer-les si en canvia l’esquema.

Tipografies Anybody i Atkinson Hyperlegible Next, three.js, icones Lucide i fórmules KaTeX amb les llicències adjuntes.
