# Mettre en ligne le module « Architecture des systèmes informatiques »

Devoir : **mardi 1er décembre, 8 h**. Le module : 9 niveaux (les 137 slides en 8 niveaux, plus le TD corrigé), 119 cartes, 112 questions. Chaque niveau explique les « pourquoi », donne un cas concret et la méthode. Il s'importe **tout seul** au démarrage de l'API et se relie au devoir de mardi.

## 1. Envoyer le code sur GitHub

Si ce n'est pas déjà fait, dans PowerShell :

```powershell
cd "C:\Users\rachi\Desktop\DON'T_OPEN\A PDF DROIT 26\RSI_Home_Teacher"
```

```powershell
git add -A; git commit -m "Module Architecture des systemes informatiques"; git push origin main
```

**Vérification** : sur github.com/RBonsa404/RSI-Home-Teacher, le dernier commit est celui-ci.

## 2. Choisir ton cas

| Ta situation | Quoi faire |
|---|---|
| **La plateforme n'est pas encore en ligne** | suivre `Guide_Deploiement_O2switch_V1.md` en entier : le module est inclus d'office |
| **La plateforme est déjà en ligne** | étape 3 ci-dessous : rien d'autre à faire, ni o2switch ni base |

## 3. Plateforme déjà en ligne : laisser Render redéployer

1. Render > espace `RSI Home Teacher` > service `rsi-home-teacher-api`. Le déploiement démarre seul après le push (sinon : **Manual Deploy** > **Deploy latest commit**).
2. Vérifier dans **Environment** que `APP_AMORCAGE` vaut toujours `true`. `APP_COMPTES_MOT_DE_PASSE` n'est **pas** nécessaire.
3. Attendre dans les journaux :

```
Module publié : Architecture des systèmes informatiques : cours complet et TD
Amorçage de la plateforme terminé
```

**Vérification** : sur le site, **Modules** affiche « Architecture des systèmes informatiques : cours complet et TD » avec « Devoir le mar. 1 déc. ».

Le site o2switch et l'application Android n'ont **pas** à être reconstruits : ils lisent le module depuis l'API.

Sur une plateforme déjà en ligne, la matière garde son ancien nom « Architecture des ordinateurs » : c'est normal, le module est bien celui du cours.

Si une première version du module était déjà en ligne, les journaux affichent aussi `Ancienne version archivée` : elle disparaît, le devoir passe à la nouvelle. La progression faite sur l'ancienne version n'est pas reprise.

## 4. À dire à la promo

| Quand | Programme conseillé |
|---|---|
| Dimanche soir | niveaux 1 à 3 (histoire, types et serveurs, bus et carte mère) |
| Lundi matin | niveaux 4 et 5 (mémoires, disques et codages) |
| Lundi après-midi | niveaux 6 et 7 (processeur, assembleur) |
| Lundi soir | niveau 8 (RAID, NAS, SAN), puis **TD corrigé** en refaisant chaque exercice sur papier avant de lire |
| Mardi avant 8 h | examen blanc du module, carnet d'erreurs, cartes |

Chaque niveau : fiche, puis cartes, puis quiz (70 % pour débloquer le suivant). Pour aller vite, l'**examen blanc** est accessible sans débloquer les niveaux.

## 5. Dépannage

| Symptôme | Solution |
|---|---|
| Le module n'apparaît pas | journaux Render : chercher `Module demo/module-archi-si.json non importé` et me transmettre la ligne |
| Aucune ligne `Amorçage` | `APP_AMORCAGE` absent ou à `false` : le remettre à `true`, **Save and deploy** |
| Le devoir n'est pas relié | Espace délégué : vérifier qu'un devoir d'Architecture existe à la date de mardi |
