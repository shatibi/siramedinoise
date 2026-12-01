# Quiz Sira médinoise

200 questions tirées uniquement du cours « Période médinoise » (diapositives 8 à 39), de l’hégire jusqu’avant la bataille d’Uhud.

La page `frise-et-mindmaps.html` (frise chronologique et cartes mentales) est reliée au quiz depuis la page d’accueil.

## Le mettre en ligne sur GitHub Pages (5 minutes, gratuit)

1. Connecte-toi sur https://github.com, clique sur **+** en haut à droite puis **New repository**.
2. Nom du dépôt : par exemple `quiz-sira`. Laisse-le **Public** (GitHub Pages gratuit l’exige), puis **Create repository**.
3. Sur la page du dépôt vide, clique sur **uploading an existing file**.
4. Glisse les 5 fichiers : `index.html`, `style.css`, `app.js`, `questions.js`, `frise-et-mindmaps.html`. Clique sur **Commit changes**.
5. Va dans **Settings** → **Pages**. Dans « Branch », choisis `main` et `/ (root)`, puis **Save**.
6. Après une minute, ton site est à l’adresse : `https://TON-PSEUDO.github.io/quiz-sira/`

## Ajouter ou corriger une question

Tout est dans `questions.js`. Chaque ligne a cette forme :

    [niveau, "Question ?", "Bonne réponse", ["Fausse 1", "Fausse 2", "Fausse 3"], "Rappel du cours", numéro de diapo]

Le niveau va de 1 (simple) à 3 (précis). Dans chaque partie, les questions sont mélangées, niveau 1 d’abord, puis 2, puis 3.
