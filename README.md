# NihonGo 🇯🇵

Une petite app web pour apprendre **les hiragana** et **le vocabulaire japonais de base**, un peu à la Duolingo.
Elle s'installe sur l'écran d'accueil d'un téléphone et fonctionne hors ligne.

**▶︎ Essayer : https://harmonieg.github.io/NihonGo/**

## Ce que fait l'app

- **Parcours de leçons** : 12 unités (voyelles, lignes K à W, puis dakuten ゛ et handakuten ゜), à débloquer dans l'ordre.
  Chaque unité propose des leçons *Découvrir*, une leçon *Pratique* et des leçons *Vocabulaire*.
- **Tracé guidé** : on écrit chaque kana au doigt, trait par trait. L'app vérifie l'ordre, la forme et le sens de chaque trait
  et montre le modèle animé si besoin.
- **Moyens mnémotechniques** : une image visuelle par hiragana (ex. に = un fil et une aiguille, « needle »),
  une « autre idée » adaptée du cours Wikibooks, et la possibilité d'écrire **sa propre image** pour chaque kana
  (elle s'affiche alors en premier dans les leçons).
- **Ressources** pour aller plus loin (Wikibooks, Tofugu, Mindomax) dans l'onglet Kana.
- **≈120 mots de base**, débloqués automatiquement dès que leurs kana sont appris, avec emoji, romaji et prononciation.
- **Gamification** : XP, niveaux, série de jours 🔥, objectif quotidien, étoiles par leçon.
- **Mochi, le chat-compagnon** (façon dauphin du Flipper Zero) : il grandit avec ton niveau
  (chaton → chat au Nv 4 → maneki-neko au Nv 8) et son humeur suit ta régularité
  (content, ravi quand l'objectif est atteint, triste si tu l'oublies, endormi la nuit). On peut le renommer.
- **3 thèmes** : Papier, Game Boy (4 verts) et Flipper (orange et noir), avec police pixel pour les thèmes rétro.
- **Révision espacée** (système de Leitner) : les kana et mots ratés reviennent plus souvent.
- **Prononciation** par la voix japonaise du téléphone (synthèse vocale).
- Progression enregistrée sur l'appareil, avec export / import en JSON.

## Installer sur son téléphone

- **iPhone (Safari)** : ouvrir le lien › bouton Partager › *Sur l'écran d'accueil*.
- **Android (Chrome)** : menu ⋮ › *Installer l'application*.

Si l'audio ne marche pas sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › ajouter une voix japonaise.

## Développement

Aucune dépendance, aucune étape de build : HTML, CSS et JavaScript (modules ES) purs.

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

| Fichier | Rôle |
|---|---|
| `js/data/kana.js` | Hiragana, romaji, mnémos, découpage en unités |
| `js/data/vocab.js` | Vocabulaire (ajouter un mot = ajouter une ligne) |
| `js/data/strokes.js` | Tracés des traits (KanjiVG) |
| `js/course.js` | Parcours et génération des exercices |
| `js/trace.js` | Composant de tracé et vérification des traits |
| `js/store.js` | XP, niveaux, série, révision espacée (localStorage) |
| `js/app.js` | Écrans et navigation |
| `sw.js` | Cache hors ligne : **incrémenter `VERSION` à chaque mise à jour** |

### Le chat et le pixel art

Les sprites sont des grilles 32×32 dans `js/data/neko-sprites.js`, avec 4 « encres » seulement
(`1` contour, `2` ombre, `3` pelage, `4` accent) : leurs couleurs viennent du thème actif (`--px1` à `--px4`),
c'est ce qui permet au même chat de s'afficher en vert Game Boy ou en orange Flipper.
Les sprites provisoires sont générés par `tools/neko_gen.py` (calques de base + yeux, bouche, joues, collier).
Pour du pixel art dessiné à la main : une image PNG par pose en 4 couleurs, convertie dans ce format.

### Publier sur GitHub Pages

Settings › Pages › *Deploy from a branch* › `main` / `(root)`.

## Idées pour la suite

- Katakana (les tracés KanjiVG sont disponibles de la même façon)
- Petits kana (きゃ, しゅ…) et le っ
- Premiers kanji et phrases simples

## Crédits et licences

- Code : licence [AGPL-3.0](LICENSE) — Harmonie Games.
- Tracés des caractères (`js/data/strokes.js`) : [KanjiVG](https://kanjivg.tagaini.net) © Ulrich Apel,
  licence [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Police pixel : [DotGothic16](https://github.com/fontworks-fonts/DotGothic16) (Fontworks), licence SIL OFL 1.1 — sous-ensemble dans `fonts/`.
- Mnémos « autre idée » : adaptés du [cours de japonais de Wikibooks](https://fr.wikibooks.org/wiki/Japonais/Hiragana/Le%C3%A7on_1),
  licence CC BY-SA.
