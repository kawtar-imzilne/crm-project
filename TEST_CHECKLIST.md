# ✅ Checklist de Vérification - CRM Activities Refactor

## 🔧 Avant de tester

- [ ] Installer les dépendances: `npm install` dans `/frontend`
- [ ] Vérifier que `date-fns` est installé
- [ ] Builder le frontend: `npm run build` ou `npm run dev`
- [ ] Vérifier que le serveur Laravel fonctionne

## 📋 Tests Backend

### API Endpoints
- [ ] `GET /api/leads` → Liste des leads (statut 200)
- [ ] `GET /api/leads/{id}` → Détail du lead (statut 200)
- [ ] `GET /api/leads/{id}/activities` → Activités du lead (statut 200, tableau vide ou avec activités)
- [ ] `POST /api/activities` → Créer activité avec lead_id (statut 201)
- [ ] `POST /api/activities` → Créer sans lead_id → Erreur 422 (validation)

### Validation
- [ ] lead_id est obligatoire dans POST /api/activities
- [ ] lead_id doit exister dans la table leads
- [ ] La relation LeadActivity->lead fonctionne
- [ ] La relation Lead->activities fonctionne

### SQL Query
```sql
SELECT * FROM lead_activities 
WHERE lead_id IS NOT NULL 
ORDER BY created_at DESC;
```
Vérifier que toutes les activités ont un lead_id.

## 🎨 Tests Frontend

### Navigation
- [ ] Aller sur `/leads` → Liste affichée
- [ ] Cliquer sur un lead → Route change vers `/leads/{id}`
- [ ] Page LeadDetailPage s'affiche
- [ ] Bouton "Retour aux Leads" fonctionne

### Affichage Lead Detail
- [ ] Avatar du lead affichée
- [ ] Informations: nom, email, phone, ville affichées
- [ ] Statut badge affichage (couleur correcte)
- [ ] Priorité badge affichage (couleur correcte)
- [ ] Valeur potentielle affichée (si présente)

### Timeline Activités
- [ ] Section "Activités" affichée
- [ ] Nombre d'activités affiché
- [ ] Si aucune activité: message "Aucune activité"
- [ ] Si activités: timeline affichée avec:
  - [ ] Icônes colorées par type
  - [ ] Sujet/titre
  - [ ] Badge type
  - [ ] Badge statut
  - [ ] Badge priorité
  - [ ] Description (si présente)
  - [ ] Date (format: "15 mai 2026")

### Bouton Ajouter Activité
- [ ] Bouton visible et cliquable
- [ ] Clic ouvre modal
- [ ] Modal affiche titre "Nouvelle activité"

### Formulaire Activité
- [ ] 5 types d'activités cliquables
- [ ] Clic sur type highlight la sélection
- [ ] Champ Sujet (obligatoire sauf Note)
- [ ] Champ Description (optionnel)
- [ ] Champ Date d'échéance (optionnel)
- [ ] Select Priorité (Low, Medium, High)
- [ ] Bouton "Créer l'activité" (disabled pendant envoi)
- [ ] Bouton "Annuler" ferme modal

### Création Activité
- [ ] Remplir formulaire et envoyer
- [ ] Vérifier console: pas d'erreur 422
- [ ] Activité apparaît dans timeline
- [ ] lead_id est correct en base (SELECT * FROM lead_activities WHERE id = X)
- [ ] Statut = 'pending'
- [ ] Type = valeur sélectionnée
- [ ] Subject = valeur saisie
- [ ] Priority = valeur sélectionnée
- [ ] Due_date = valeur saisie (nullable)

### Actions Timeline
- [ ] Bouton check (toggle complété/attente)
  - [ ] Cliquer → update status dans API
  - [ ] Vérifier base: status = 'completed'
  - [ ] Badge met à jour
  - [ ] Couleur change
- [ ] Bouton delete
  - [ ] Cliquer → confirmation dialog
  - [ ] Confirmer → activité supprimée
  - [ ] Timeline mise à jour
  - [ ] Base: activité supprimée (soft delete ou delete)

## 🚨 Tests d'Erreurs

### Erreurs Attendues
- [ ] Accès `/leads/999` → "Lead non trouvé" (lead inexistant)
- [ ] Créer activité sans sujet → Erreur affichée
- [ ] Créer avec type invalide → Erreur backend 422
- [ ] Sans connexion → Redirigé vers /login

### Erreurs Non Attendues
- [ ] Pas d'erreur 500 sur les pages
- [ ] Pas d'erreur CORS
- [ ] Pas de "undefined" dans console
- [ ] Pas de "Cannot read property" errors

## 📊 Tests de Données

### Cas 1: Lead sans activités
- [ ] Aller sur `/leads/{id}` avec lead sans activités
- [ ] Message "Aucune activité pour le moment" affiché
- [ ] Clic "Ajouter activité" fonctionne
- [ ] Créer 1 activité
- [ ] Activité apparaît

### Cas 2: Lead avec plusieurs activités
- [ ] Lead avec 3+ activités
- [ ] Timeline affiche toutes les activités
- [ ] Tri décroissant par date (récentes en haut)
- [ ] Chaque type a la bonne couleur

### Cas 3: Activité avec tous les champs
- [ ] Créer activité avec:
  - [ ] Type: Réunion
  - [ ] Sujet: "Appel de suivi avec X"
  - [ ] Description: "Discuter des tarifs..."
  - [ ] Date: "2026-05-20 14:30"
  - [ ] Priorité: Haute
- [ ] Tout s'affiche correctement dans timeline

## 🔐 Tests de Sécurité

- [ ] lead_id ne peut pas être changé par user dans formulaire
- [ ] lead_id vient de URL, pas du form
- [ ] User ne peut pas créer activité pour un autre lead (verify in API)
- [ ] Softdelete fonctionnne (deleted_at is NULL dans query)

## 📱 Tests Responsive

- [ ] Desktop (1920px): Layout 2 colonnes
- [ ] Tablet (768px): Colonnes empilées?
- [ ] Mobile (375px): Lisible et utilisable
- [ ] Modal formulaire responsive
- [ ] Timeline lisible sur mobile

## ⚡ Performance

- [ ] Chargement lead < 1s
- [ ] Chargement activités < 1s
- [ ] Création activité < 2s
- [ ] Pas de lag lors du scroll timeline
- [ ] Pas de lag lors des animations

## 🎯 Final Verification

- [ ] Pas d'erreurs console
- [ ] Pas d'avertissements console (sauf les warnings React acceptables)
- [ ] Tous les éléments affichés avec les bonnes couleurs
- [ ] Les icônes s'affichent correctement
- [ ] Les dates sont formatées correctement (locale fr)
- [ ] Les transitions/animations sont fluides

## 📝 Notes

- Les warnings React ESLint sur setState dans useEffect sont acceptables pour les appels API
- Les activités peuvent avoir due_date = NULL (optionnel)
- Le user_id peut être NULL si user non connecté
- Les soft deletes peuvent être activés en base (SoftDeletes trait)

---

**Test Date:** _____________  
**Tester:** _____________  
**Résultat:** ☐ PASS  ☐ FAIL  
**Notes:** _________________________________
