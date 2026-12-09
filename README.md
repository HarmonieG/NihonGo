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
- Mnémos « autre idée » : adaptés du [cours de japonais de Wikibooks](https://fr.wikibooks.org/wiki/Japonais/Hiragana/Le%C3%A7on_1),
  licence CC BY-SA.
