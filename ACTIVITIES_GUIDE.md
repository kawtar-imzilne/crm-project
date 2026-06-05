# 🎯 CRM LuxPur - Guide d'utilisation des Activités

## Vue d'ensemble

Le système d'activités a été refactorisé pour suivre une approche CRM professionnelle. Les activités sont maintenant **toujours liées à un Lead** et ne peuvent plus être créées sans contexte.

## Structure

```
Lead (liste) → Clic sur Lead → LeadDetailPage (/leads/:id)
                                    ↓
                              Informations Lead
                              + Timeline Activités
                              + Bouton "Ajouter Activité"
```

## Flux d'utilisation

### 1️⃣ Page Leads (`/leads`)
- Liste complète de tous les leads
- Cliquer sur un lead pour voir ses détails

### 2️⃣ Page Détail Lead (`/leads/:id`)

**En haut à gauche :** Bouton "Retour aux Leads"

**Colonne gauche :**
- Avatar du lead
- Nom, Catégorie
- Statut & Priorité (badges colorés)
- Contacts (Email, Téléphone, Localisation, Source)
- Valeur potentielle

**Colonne droite :**
- **Titre:** "Activités" avec nombre total
- **Bouton:** "Ajouter une activité" (bleu)
- **Timeline:** Liste verticale des activités (récentes en haut)

### 3️⃣ Ajouter une Activité

**Clic sur "Ajouter une activité"** → Modal formulaire

**Types d'activités:**
- 📞 Appel téléphonique
- ✉️ Email
- 👥 Réunion
- ✅ Tâche
- 📝 Note

**Champs:**
- Type (obligatoire, sélection visuelle)
- Sujet (obligatoire sauf pour notes)
- Description (optionnel)
- Date d'échéance (optionnel)
- Priorité (Basse, Moyenne, Haute)

**Le lead_id est automatiquement récupéré depuis l'URL (/leads/:id)**

### 4️⃣ Timeline Activités

Chaque activité affiche:
- **Icône colorée** selon le type
- **Titre/Sujet**
- **Badge type** (📞, ✉️, etc.)
- **Badge statut** (En attente, Complété, Annulé)
- **Badge priorité** (🟢 🟡 🔴)
- **Description** (si présente)
- **Date due** (si présente)
- **Actions:**
  - ✅ **Bouton Check** - Marquer comme complété/en attente
  - 🗑️ **Bouton Delete** - Supprimer l'activité

### 5️⃣ Couleurs par Type

| Type | Couleur | Icône |
|------|---------|-------|
| Appel | 🔵 Bleu | Phone |
| Email | 🔷 Cyan | Mail |
| Réunion | 🟡 Jaune | Users |
| Tâche | 🔴 Rouge | CheckSquare |
| Note | 🟣 Violet | MessageCircle |

## Points Importants

✅ **lead_id est obligatoire** - Il provient de l'URL
✅ **Pas de select "Lead"** dans le formulaire
✅ **Les activités ne s'affichent que dans le contexte du lead**
✅ **Format de date:** dd MMM yyyy (ex: 15 Mai 2026)
✅ **Tri:** Plus récentes en haut
✅ **Validation:** Backend valide que lead_id existe

## API Endpoints

```
GET  /api/leads/{id}/activities      → Récupérer activités du lead
POST /api/activities                 → Créer activité
     Params: {
       lead_id (required),
       type (required),
       subject,
       description,
       due_date,
       priority
     }
PUT  /api/activities/{id}/status     → Mettre à jour statut
DELETE /api/activities/{id}          → Supprimer activité
```

## Architecture Fichiers

```
frontend/
  src/
    pages/
      LeadDetailPage.jsx              ← Page principale
      Leads.jsx                       ← Liste + navigation
    components/
      Activities/
        ActivityTimeline.jsx          ← Affichage timeline
        ActivityFormModal.jsx         ← Formulaire création
    services/
      activityService.js             ← API calls
    routes/
      AppRoutes.jsx                  ← Route /leads/:id
```

## Dépendances

- **date-fns** - Formatage de dates
- **lucide-react** - Icônes
- **axios** - HTTP client

## Correction d'erreurs courantes

### ❌ Erreur: "Lead not found"
→ Vérifier que l'ID dans l'URL existe
→ Retourner à /leads et cliquer à nouveau

### ❌ Erreur: "lead_id cannot be null"
→ Le formulaire doit être ouvert depuis /leads/:id
→ Ne pas créer d'activité sans contexte Lead

### ❌ Activités ne s'affichent pas
→ Rafraîchir la page (F5)
→ Vérifier que lead_id est correct dans la base

## Améliorations futures

- [ ] Édition d'activités existantes
- [ ] Filtrage par type dans la timeline
- [ ] Export PDF du lead + activités
- [ ] Tâches récurrentes
- [ ] Rappels/notifications
- [ ] Intégration calendrier

---

**Version:** 1.0  
**Date:** Mai 2026  
**Statut:** Production ✅
