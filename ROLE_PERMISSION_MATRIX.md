# Luxpure CRM — Matrice des Rôles & Permissions

> Généré le 09/06/2026 — Basé sur l'analyse complète du projet (backend Laravel + frontend React)

---

## 1. Rôles Identifiés

| Rôle DB | Libellé | Code |
|---------|---------|------|
| `admin` | Admin | Full access |
| `sales` | Commercial | Accès commercial & ventes |
| `support` | Agent Support | Accès support & tickets |
| `viewer` | Viewer | Lecture seule |

*Mapping: la colonne `role` enum dans `users` table contient `['admin', 'sales', 'support', 'viewer']`.*

---

## 2. Modules Existants (Scan Complet du Projet)

### Pages & Routes Frontend

| # | Module | Route | Page | Sidebar Visible |
|---|--------|-------|------|----------------|
| 1 | Dashboard | `/dashboard` | `Dashboard.jsx` | ✅ Oui |
| 2 | Leads | `/leads` + `/leads/:id` | `Leads.jsx`, `LeadDetailPage.jsx`, `LeadForm.jsx` | ✅ Oui |
| 3 | Objectifs | `/objectives` + `/objectives/:id` | `Objectives.jsx`, `ObjectivesList.jsx`, `ObjectivesNew.jsx`, `ObjectiveDetailPage.jsx` | ✅ Oui |
| 4 | Équipe | `/team` + `/team-member/:id` | `Team.jsx`, `TeamMemberReport/index.jsx` | ✅ Oui |
| 5 | Clients | `/clients` | `Clients/Clients.jsx`, `ClientForm.jsx` | ✅ Oui |
| 6 | Pipeline (Kanban) | `/kanban` | `kanban.jsx` | ✅ Oui |
| 7 | Paiements | `/payments` | `payments/Payments.jsx` | ✅ Oui |
| 8 | Abonnements | `/subscriptions` | `Subscriptions/Subscriptions.jsx`, `SubscriptionForm.jsx`, `SubscriptionDetail.jsx` | ✅ Oui |
| 9 | Messagerie | `/messaging` | `Messaging/Messaging.jsx`, `ChatWindow.jsx`, `ConversationList.jsx` | ✅ Oui |
| 10 | Tickets | `/tickets` | `Tickets/Tickets.jsx`, `TicketDetails.jsx`, `TicketForm.jsx` | ✅ Oui |
| 11 | Rapports | `/reports` | **Non implémenté** (sidebar uniquement) | ✅ Oui (mais 404) |
| 12 | Paramètres | `/settings` | `Settings.jsx` | ✅ Oui (pied sidebar) |
| 13 | Aide & Support | `/help` | `HelpPage.jsx` | ✅ Oui (pied sidebar) |
| 14 | Notifications | `/notifications` | `notifications/Notifications.jsx` | ❌ Non (icône navbar) |
| 15 | Activités | `/activities` + `/activities/pending` + `/activities/calendar` | `Activities/index.jsx` | ❌ Non |
| 16 | Calendrier | `/calendar` | `CalendarPage.jsx` | ❌ Non |
| 17 | Produits & Services | `/products` | `products/Products.jsx`, `ProductForm.jsx` | ❌ Non |
| 18 | Factures | `/invoices` | `invoices/Invoices.jsx`, `InvoiceForm.jsx`, `InvoiceDetail.jsx` | ❌ Non |

### API / Controllers Backend

| Module | Controller | CRUD | Export | Import |
|--------|-----------|------|--------|--------|
| Auth | `AuthController` | Register, Login, Logout, Me | - | - |
| Profile | `ProfileController` | Update, Avatar Upload/Delete | - | - |
| Dashboard | `DashboardController` | Stats, Team, TeamMember | - | - |
| Leads | `LeadController` | ✅ CRUD | ✅ CSV | ✅ CSV |
| Clients | `ClientController` | ✅ CRUD | ✅ CSV | ✅ CSV |
| Pipeline | `PipelineController` | Index, Move, History, Stats | - | - |
| Objectives | `ObjectiveController` | ✅ CRUD, Evolution, Stats | - | - |
| Activities | `ActivityController` | ✅ CRUD, Stats, CalendarEvents | - | - |
| Subscriptions | `SubscriptionController` | ✅ CRUD + Items + Cancel + GenerateInvoice | - | - |
| Invoices | `InvoiceController` | ✅ CRUD + CheckOverdue | ✅ PDF | - |
| Payments | `PaymentController` | ✅ Store (on invoice) + Index/Show/Destroy | - | - |
| Products | `ProductController` | ✅ CRUD | - | - |
| Tickets | `TicketController` | ✅ CRUD + Reply + Notes + Attachments + Status + Stats + Timeline + SendSolution | ✅ PDF | - |
| TicketCategories | `TicketCategoryController` | ✅ CRUD | - | - |
| Conversations | `ConversationController` | ✅ CRUD + Participants + Messages | - | - |
| Messages | `MessageController` | Index, Store, MarkAsRead | - | - |
| Calls | `CallController` | Offer, Answer, IceCandidate, Hangup | - | - |
| Notifications | `NotificationController` | Index, MarkRead, MarkAllRead, Destroy | - | - |
| Users | `UserController` | Index (list) | - | - |
| Settings | `SettingsController` | Index, Update (user prefs) | - | - |
| Calendar | `CalendarController` | ✅ CRUD Events | - | - |
| Categories | `CategoryController` | Index | - | - |
| Sources | `SourceController` | Index | - | - |

---

## 3. Matrice Complète des Permissions

### **Dashboard**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir le dashboard | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Voir KPI (Revenu, Leads) | ✅ Tous | ✅ Tous | ⚠️ Limité (tickets, activités) | ✅ Tous (lecture) |
| Voir vue Équipe | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Voir pipeline commercial | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui (lecture) |
| Actualiser les données | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |

### **Leads**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir détail | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Créer | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Modifier | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Exporter CSV | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Importer CSV | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |

### **Clients**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Voir détail | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Créer | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Modifier | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Exporter CSV | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Importer CSV | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |

### **Pipeline (Kanban)**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir le pipeline | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Déplacer un lead | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Voir historique | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir statistiques | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |

### **Objectifs**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir détail | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Créer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Modifier | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Voir évolution/stats | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |

### **Équipe**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir rapport membre | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir stats équipe | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |

### **Abonnements**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir détail | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Créer | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Modifier | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Ajouter des items | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Générer facture | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Annuler abonnement | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |

### **Paiements**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir détail | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Créer (encaisser) | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Exporter Excel | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |

### **Factures**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Voir détail | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Créer | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Modifier | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Envoyer par email | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Télécharger PDF | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Exporter Excel | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |

### **Produits & Services**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ❌ Non | ✅ Oui |
| Créer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Modifier | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ❌ Non | ❌ Non | ❌ Non |

### **Tickets**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Tous | ✅ Tous | ✅ Assignés + Créés | ❌ Non |
| Voir détail | ✅ Tous | ✅ Tous | ✅ Assignés + Créés | ❌ Non |
| Créer | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Répondre | ✅ Oui | ✅ Oui | ✅ (si assigné/créé) | ❌ Non |
| Ajouter note interne | ✅ Oui | ✅ Oui | ✅ (si assigné/créé) | ❌ Non |
| Modifier statut | ✅ Oui | ✅ Oui | ✅ (si assigné/créé) | ❌ Non |
| Assigner agent | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Supprimer | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Envoyer solution | ✅ Oui | ✅ Oui | ✅ (si assigné) | ❌ Non |
| Exporter PDF | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Voir timeline | ✅ Oui | ✅ Oui | ✅ (si assigné/créé) | ❌ Non |

*Correspond au `TicketPolicy.php` existant.*

### **Messagerie**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir conversations | ✅ Oui | ✅ Oui (limité) | ✅ Oui (limité) | ❌ Non |
| Envoyer messages | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Créer conversation | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Appels vocaux/vidéo | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |

### **Notifications**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la liste | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Marquer comme lu | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Tout marquer lu | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Supprimer | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |

### **Activités**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir le calendrier | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Voir la timeline | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Voir les stats | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Créer une activité | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Modifier le statut | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Supprimer | ✅ Oui | ✅ Oui (ses activités) | ✅ Oui (ses activités) | ❌ Non |

### **Calendrier**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir les événements | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Créer événement | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Modifier événement | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |
| Supprimer événement | ✅ Oui | ✅ Oui | ✅ Oui | ❌ Non |

### **Paramètres**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir paramètres | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Modifier langue/devise/timezone | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |

### **Aide & Support**
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir la page | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |

### **Rapports** (Page prévue mais non implémentée)
| Action | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| Voir les rapports | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |
| Exporter | ✅ Oui | ✅ Oui | ❌ Non | ❌ Non |

---

## 4. Recommandations de Restrictions

### Pages cachées par rôle

| Page/Route | Admin | Commercial | Agent Support | Viewer |
|------------|-------|-----------|---------------|--------|
| `/leads` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/leads/:id` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/objectives` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/objectives/:id` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/team` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/team-member/:id` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/kanban` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/subscriptions` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/payments` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/invoices` | ✅ Visible | ✅ Visible | ✅ Visible | ✅ Visible |
| `/products` | ✅ Visible | ✅ Visible | 🚫 Caché | ✅ Visible |
| `/tickets` | ✅ Visible | ✅ Visible | ✅ Visible | 🚫 Caché |
| `/messaging` | ✅ Visible | ✅ Visible | ✅ Visible | 🚫 Caché |
| `/reports` | ✅ Visible | ✅ Visible | 🚫 Caché | 🚫 Caché |
| `/activities` | ✅ Visible | ✅ Visible | ✅ Visible | ✅ Visible |
| `/calendar` | ✅ Visible | ✅ Visible | ✅ Visible | ✅ Visible |
| `/notifications` | ✅ Visible | ✅ Visible | ✅ Visible | ✅ Visible |
| `/settings` | ✅ Visible | ✅ Visible | ✅ Visible | ✅ Visible |
| `/help` | ✅ Visible | ✅ Visible | ✅ Visible | ✅ Visible |

### Éléments Sidebar visibles par rôle

| Menu Sidebar | Admin | Commercial | Agent Support | Viewer |
|-------------|-------|-----------|---------------|--------|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Leads | ✅ | ✅ | 🚫 | ✅ |
| Objectifs | ✅ | ✅ | 🚫 | ✅ |
| Équipe | ✅ | ✅ | 🚫 | ✅ |
| Clients | ✅ | ✅ | ✅ | ✅ |
| Pipeline | ✅ | ✅ | 🚫 | ✅ |
| Paiements | ✅ | ✅ | 🚫 | ✅ |
| Abonnements | ✅ | ✅ | 🚫 | ✅ |
| Messagerie | ✅ | ✅ | ✅ | 🚫 |
| Tickets | ✅ | ✅ | ✅ | 🚫 |
| Rapports | ✅ | ✅ | 🚫 | 🚫 |
| Paramètres | ✅ | ✅ | ✅ | ✅ |
| Aide & Support | ✅ | ✅ | ✅ | ✅ |

### Dashboard Widgets par rôle

| Widget | Admin | Commercial | Agent Support | Viewer |
|--------|-------|-----------|---------------|--------|
| KPI Total Leads | ✅ | ✅ | 🚫 Cache | ✅ |
| KPI Taux Conversion | ✅ | ✅ | 🚫 Cache | ✅ |
| KPI Revenu Total | ✅ | ✅ | 🚫 Cache | ✅ |
| KPI Clients | ✅ | ✅ | ✅ | ✅ |
| KPI Activités | ✅ | ✅ | ✅ | ✅ |
| KPI Tickets Ouverts | ✅ | ✅ | ✅ | ✅ |
| Graphique Évolution Leads | ✅ | ✅ | 🚫 Cache | ✅ |
| Graphique Revenus vs Pertes | ✅ | ✅ | 🚫 Cache | ✅ |
| Graphique Leads par Statut | ✅ | ✅ | 🚫 Cache | ✅ |
| Top Sources | ✅ | ✅ | 🚫 Cache | ✅ |
| Pipeline Commercial | ✅ | ✅ | 🚫 Cache | ✅ |
| Derniers Leads | ✅ | ✅ | 🚫 Cache | ✅ |
| Activités Récentes | ✅ | ✅ | ✅ | ✅ |
| Vue Équipe | ✅ | 🚫 | 🚫 | 🚫 |

---

## 5. Structure de Données Recommendation

### Table `roles` (nouvelle)

```sql
CREATE TABLE roles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,        -- 'admin', 'sales', 'support', 'viewer'
    label VARCHAR(100) NOT NULL,             -- 'Admin', 'Commercial', 'Agent Support', 'Viewer'
    description TEXT NULL,
    is_system BOOLEAN DEFAULT TRUE,          -- Cannot delete system roles
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);
```

### Table `permissions` (nouvelle)

```sql
CREATE TABLE permissions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,       -- e.g. 'leads.create', 'tickets.assign'
    module VARCHAR(50) NOT NULL,             -- e.g. 'leads', 'tickets', 'clients'
    action VARCHAR(50) NOT NULL,             -- 'view', 'create', 'edit', 'delete', 'export', 'import'
    label VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);
```

### Table `role_has_permissions` (nouvelle)

```sql
CREATE TABLE role_has_permissions (
    role_id BIGINT UNSIGNED NOT NULL,
    permission_id BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);
```

### Table `user_has_roles` (nouvelle — si multi-rôle souhaité)

```sql
CREATE TABLE user_has_roles (
    user_id BIGINT UNSIGNED NOT NULL,
    role_id BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);
```

---

## 6. Permissions Seeder Data

```php
// database/seeders/RolePermissionSeeder.php

$permissions = [
    // Dashboard
    ['name' => 'dashboard.view', 'module' => 'dashboard', 'action' => 'view', 'label' => 'Voir le dashboard'],
    ['name' => 'dashboard.view_team', 'module' => 'dashboard', 'action' => 'view_team', 'label' => 'Voir vue équipe'],
    ['name' => 'dashboard.view_pipeline', 'module' => 'dashboard', 'action' => 'view_pipeline', 'label' => 'Voir pipeline commercial'],

    // Leads
    ['name' => 'leads.view', 'module' => 'leads', 'action' => 'view', 'label' => 'Voir les leads'],
    ['name' => 'leads.create', 'module' => 'leads', 'action' => 'create', 'label' => 'Créer un lead'],
    ['name' => 'leads.edit', 'module' => 'leads', 'action' => 'edit', 'label' => 'Modifier un lead'],
    ['name' => 'leads.delete', 'module' => 'leads', 'action' => 'delete', 'label' => 'Supprimer un lead'],
    ['name' => 'leads.export', 'module' => 'leads', 'action' => 'export', 'label' => 'Exporter les leads'],
    ['name' => 'leads.import', 'module' => 'leads', 'action' => 'import', 'label' => 'Importer des leads'],

    // Clients
    ['name' => 'clients.view', 'module' => 'clients', 'action' => 'view', 'label' => 'Voir les clients'],
    ['name' => 'clients.create', 'module' => 'clients', 'action' => 'create', 'label' => 'Créer un client'],
    ['name' => 'clients.edit', 'module' => 'clients', 'action' => 'edit', 'label' => 'Modifier un client'],
    ['name' => 'clients.delete', 'module' => 'clients', 'action' => 'delete', 'label' => 'Supprimer un client'],
    ['name' => 'clients.export', 'module' => 'clients', 'action' => 'export', 'label' => 'Exporter les clients'],
    ['name' => 'clients.import', 'module' => 'clients', 'action' => 'import', 'label' => 'Importer des clients'],

    // Pipeline
    ['name' => 'pipeline.view', 'module' => 'pipeline', 'action' => 'view', 'label' => 'Voir le pipeline'],
    ['name' => 'pipeline.move', 'module' => 'pipeline', 'action' => 'move', 'label' => 'Déplacer un lead dans le pipeline'],

    // Objectifs
    ['name' => 'objectives.view', 'module' => 'objectives', 'action' => 'view', 'label' => 'Voir les objectifs'],
    ['name' => 'objectives.create', 'module' => 'objectives', 'action' => 'create', 'label' => 'Créer un objectif'],
    ['name' => 'objectives.edit', 'module' => 'objectives', 'action' => 'edit', 'label' => 'Modifier un objectif'],
    ['name' => 'objectives.delete', 'module' => 'objectives', 'action' => 'delete', 'label' => 'Supprimer un objectif'],

    // Team
    ['name' => 'team.view', 'module' => 'team', 'action' => 'view', 'label' => 'Voir l\'équipe'],
    ['name' => 'team.view_report', 'module' => 'team', 'action' => 'view_report', 'label' => 'Voir rapport membre'],

    // Subscriptions
    ['name' => 'subscriptions.view', 'module' => 'subscriptions', 'action' => 'view', 'label' => 'Voir les abonnements'],
    ['name' => 'subscriptions.create', 'module' => 'subscriptions', 'action' => 'create', 'label' => 'Créer un abonnement'],
    ['name' => 'subscriptions.edit', 'module' => 'subscriptions', 'action' => 'edit', 'label' => 'Modifier un abonnement'],
    ['name' => 'subscriptions.delete', 'module' => 'subscriptions', 'action' => 'delete', 'label' => 'Supprimer un abonnement'],
    ['name' => 'subscriptions.cancel', 'module' => 'subscriptions', 'action' => 'cancel', 'label' => 'Annuler un abonnement'],
    ['name' => 'subscriptions.generate_invoice', 'module' => 'subscriptions', 'action' => 'generate_invoice', 'label' => 'Générer facture'],

    // Payments
    ['name' => 'payments.view', 'module' => 'payments', 'action' => 'view', 'label' => 'Voir les paiements'],
    ['name' => 'payments.create', 'module' => 'payments', 'action' => 'create', 'label' => 'Enregistrer un paiement'],
    ['name' => 'payments.delete', 'module' => 'payments', 'action' => 'delete', 'label' => 'Supprimer un paiement'],

    // Invoices
    ['name' => 'invoices.view', 'module' => 'invoices', 'action' => 'view', 'label' => 'Voir les factures'],
    ['name' => 'invoices.create', 'module' => 'invoices', 'action' => 'create', 'label' => 'Créer une facture'],
    ['name' => 'invoices.edit', 'module' => 'invoices', 'action' => 'edit', 'label' => 'Modifier une facture'],
    ['name' => 'invoices.delete', 'module' => 'invoices', 'action' => 'delete', 'label' => 'Supprimer une facture'],
    ['name' => 'invoices.send_email', 'module' => 'invoices', 'action' => 'send_email', 'label' => 'Envoyer facture par email'],
    ['name' => 'invoices.export_pdf', 'module' => 'invoices', 'action' => 'export_pdf', 'label' => 'Télécharger facture PDF'],

    // Products
    ['name' => 'products.view', 'module' => 'products', 'action' => 'view', 'label' => 'Voir les produits'],
    ['name' => 'products.create', 'module' => 'products', 'action' => 'create', 'label' => 'Créer un produit'],
    ['name' => 'products.edit', 'module' => 'products', 'action' => 'edit', 'label' => 'Modifier un produit'],
    ['name' => 'products.delete', 'module' => 'products', 'action' => 'delete', 'label' => 'Supprimer un produit'],

    // Tickets
    ['name' => 'tickets.view', 'module' => 'tickets', 'action' => 'view', 'label' => 'Voir les tickets'],
    ['name' => 'tickets.create', 'module' => 'tickets', 'action' => 'create', 'label' => 'Créer un ticket'],
    ['name' => 'tickets.reply', 'module' => 'tickets', 'action' => 'reply', 'label' => 'Répondre à un ticket'],
    ['name' => 'tickets.edit_status', 'module' => 'tickets', 'action' => 'edit_status', 'label' => 'Modifier le statut'],
    ['name' => 'tickets.assign', 'module' => 'tickets', 'action' => 'assign', 'label' => 'Assigner un agent'],
    ['name' => 'tickets.delete', 'module' => 'tickets', 'action' => 'delete', 'label' => 'Supprimer un ticket'],
    ['name' => 'tickets.export_pdf', 'module' => 'tickets', 'action' => 'export_pdf', 'label' => 'Exporter ticket en PDF'],

    // Messaging
    ['name' => 'messaging.view', 'module' => 'messaging', 'action' => 'view', 'label' => 'Voir la messagerie'],
    ['name' => 'messaging.send', 'module' => 'messaging', 'action' => 'send', 'label' => 'Envoyer un message'],
    ['name' => 'messaging.conversation_create', 'module' => 'messaging', 'action' => 'conversation_create', 'label' => 'Créer une conversation'],

    // Notifications
    ['name' => 'notifications.view', 'module' => 'notifications', 'action' => 'view', 'label' => 'Voir les notifications'],
    ['name' => 'notifications.mark_read', 'module' => 'notifications', 'action' => 'mark_read', 'label' => 'Marquer comme lu'],
    ['name' => 'notifications.delete', 'module' => 'notifications', 'action' => 'delete', 'label' => 'Supprimer notification'],

    // Activities
    ['name' => 'activities.view', 'module' => 'activities', 'action' => 'view', 'label' => 'Voir les activités'],
    ['name' => 'activities.create', 'module' => 'activities', 'action' => 'create', 'label' => 'Créer une activité'],
    ['name' => 'activities.edit_status', 'module' => 'activities', 'action' => 'edit_status', 'label' => 'Modifier statut activité'],
    ['name' => 'activities.delete', 'module' => 'activities', 'action' => 'delete', 'label' => 'Supprimer une activité'],

    // Calendar
    ['name' => 'calendar.view', 'module' => 'calendar', 'action' => 'view', 'label' => 'Voir le calendrier'],
    ['name' => 'calendar.create', 'module' => 'calendar', 'action' => 'create', 'label' => 'Créer événement'],
    ['name' => 'calendar.edit', 'module' => 'calendar', 'action' => 'edit', 'label' => 'Modifier événement'],
    ['name' => 'calendar.delete', 'module' => 'calendar', 'action' => 'delete', 'label' => 'Supprimer événement'],

    // Reports
    ['name' => 'reports.view', 'module' => 'reports', 'action' => 'view', 'label' => 'Voir les rapports'],
    ['name' => 'reports.export', 'module' => 'reports', 'action' => 'export', 'label' => 'Exporter les rapports'],

    // User Management
    ['name' => 'users.view', 'module' => 'users', 'action' => 'view', 'label' => 'Voir les utilisateurs'],
    ['name' => 'users.create', 'module' => 'users', 'action' => 'create', 'label' => 'Créer un utilisateur'],
    ['name' => 'users.edit', 'module' => 'users', 'action' => 'edit', 'label' => 'Modifier un utilisateur'],
    ['name' => 'users.delete', 'module' => 'users', 'action' => 'delete', 'label' => 'Supprimer un utilisateur'],
    ['name' => 'users.manage_roles', 'module' => 'users', 'action' => 'manage_roles', 'label' => 'Gérer les rôles'],
];
```

---

## 7. Rôle → Permissions Mapping

```php
$rolePermissions = [
    'admin' => [
        // Toutes les permissions
        'dashboard.view', 'dashboard.view_team', 'dashboard.view_pipeline',
        'leads.view', 'leads.create', 'leads.edit', 'leads.delete', 'leads.export', 'leads.import',
        'clients.view', 'clients.create', 'clients.edit', 'clients.delete', 'clients.export', 'clients.import',
        'pipeline.view', 'pipeline.move',
        'objectives.view', 'objectives.create', 'objectives.edit', 'objectives.delete',
        'team.view', 'team.view_report',
        'subscriptions.view', 'subscriptions.create', 'subscriptions.edit', 'subscriptions.delete',
        'subscriptions.cancel', 'subscriptions.generate_invoice',
        'payments.view', 'payments.create', 'payments.delete',
        'invoices.view', 'invoices.create', 'invoices.edit', 'invoices.delete',
        'invoices.send_email', 'invoices.export_pdf',
        'products.view', 'products.create', 'products.edit', 'products.delete',
        'tickets.view', 'tickets.create', 'tickets.reply', 'tickets.edit_status',
        'tickets.assign', 'tickets.delete', 'tickets.export_pdf',
        'messaging.view', 'messaging.send', 'messaging.conversation_create',
        'notifications.view', 'notifications.mark_read', 'notifications.delete',
        'activities.view', 'activities.create', 'activities.edit_status', 'activities.delete',
        'calendar.view', 'calendar.create', 'calendar.edit', 'calendar.delete',
        'reports.view', 'reports.export',
        'users.view', 'users.create', 'users.edit', 'users.delete', 'users.manage_roles',
    ],
    'sales' => [
        'dashboard.view', 'dashboard.view_pipeline',
        'leads.view', 'leads.create', 'leads.edit', 'leads.delete', 'leads.export', 'leads.import',
        'clients.view', 'clients.create', 'clients.edit', 'clients.export',
        'pipeline.view', 'pipeline.move',
        'objectives.view',
        'team.view', 'team.view_report',
        'subscriptions.view', 'subscriptions.create', 'subscriptions.edit',
        'subscriptions.generate_invoice',
        'payments.view', 'payments.create',
        'invoices.view', 'invoices.create', 'invoices.edit', 'invoices.send_email', 'invoices.export_pdf',
        'products.view',
        'tickets.view', 'tickets.create', 'tickets.reply', 'tickets.edit_status',
        'tickets.assign', 'tickets.delete', 'tickets.export_pdf',
        'messaging.view', 'messaging.send', 'messaging.conversation_create',
        'notifications.view', 'notifications.mark_read', 'notifications.delete',
        'activities.view', 'activities.create', 'activities.edit_status', 'activities.delete',
        'calendar.view', 'calendar.create', 'calendar.edit', 'calendar.delete',
        'reports.view',
    ],
    'support' => [
        'dashboard.view',
        'clients.view',
        'invoices.view', 'invoices.export_pdf',
        'tickets.view', 'tickets.create', 'tickets.reply', 'tickets.edit_status',
        'tickets.export_pdf',
        'messaging.view', 'messaging.send',
        'notifications.view', 'notifications.mark_read', 'notifications.delete',
        'activities.view', 'activities.create', 'activities.edit_status',
        'calendar.view', 'calendar.create', 'calendar.edit', 'calendar.delete',
    ],
    'viewer' => [
        'dashboard.view',
        'leads.view', 'leads.export',
        'clients.view', 'clients.export',
        'pipeline.view',
        'objectives.view',
        'team.view', 'team.view_report',
        'subscriptions.view',
        'payments.view',
        'invoices.view', 'invoices.export_pdf',
        'products.view',
        'notifications.view', 'notifications.mark_read',
        'activities.view',
        'calendar.view',
    ],
];
```

---

## 8. Backend Middleware Mapping

### Middleware recommandé : `CheckPermission`

```php
// app/Http/Middleware/CheckPermission.php
public function handle(Request $request, Closure $next, $permission)
{
    $user = auth()->user();
    
    // Admin bypass
    if ($user->role === 'admin') {
        return $next($request);
    }
    
    // Check permission based on role
    $permissions = config("permissions.{$user->role}", []);
    
    if (!in_array($permission, $permissions)) {
        return response()->json(['message' => 'Forbidden'], 403);
    }
    
    return $next($request);
}
```

### Route Middleware Application

```php
// routes/api.php

Route::middleware(['auth:api', 'locale'])->group(function () {
    // Dashboard
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/dashboard/team', [DashboardController::class, 'team'])->middleware('permission:team.view');
    Route::get('/dashboard/team/{id}', [DashboardController::class, 'teamMember'])->middleware('permission:team.view_report');

    // Leads
    Route::get('/leads/export', [LeadController::class, 'export'])->middleware('permission:leads.export');
    Route::post('/leads/import', [LeadController::class, 'import'])->middleware('permission:leads.import');
    Route::apiResource('/leads', LeadController::class)->middleware('permission:leads.view');

    // Clients
    Route::get('/clients/export', [ClientController::class, 'export'])->middleware('permission:clients.export');
    Route::apiResource('/clients', ClientController::class);

    // Pipeline
    Route::get('/pipeline', [PipelineController::class, 'index'])->middleware('permission:pipeline.view');
    Route::put('/pipeline/leads/{leadId}/move', [PipelineController::class, 'moveLead'])->middleware('permission:pipeline.move');

    // Tickets
    Route::apiResource('/tickets', TicketController::class);
    Route::post('/tickets/{ticket}/reply', [TicketController::class, 'addReply'])->middleware('permission:tickets.reply');
    Route::patch('/tickets/{ticket}/status', [TicketController::class, 'updateStatus'])->middleware('permission:tickets.edit_status');
    Route::post('/tickets/{ticket}/assign', [TicketController::class, 'assign'])->middleware('permission:tickets.assign');
    Route::get('/tickets/{ticket}/export/pdf', [TicketPdfController::class, 'exportPdf'])->middleware('permission:tickets.export_pdf');

    // Users management
    Route::get('/users', [UserController::class, 'index'])->middleware('permission:users.view');
    Route::post('/users', [UserController::class, 'store'])->middleware('permission:users.create');
    Route::put('/users/{id}', [UserController::class, 'update'])->middleware('permission:users.edit');
    Route::delete('/users/{id}', [UserController::class, 'destroy'])->middleware('permission:users.delete');
    Route::put('/users/{id}/role', [UserController::class, 'updateRole'])->middleware('permission:users.manage_roles');
    
    // ... autres routes avec middleware permission
});
```

---

## 9. Frontend Route Guards

```jsx
// frontend/src/components/RouteGuard.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PERMISSIONS_MAP = {
    admin: [
        'dashboard', 'leads', 'objectives', 'team', 'clients', 'pipeline',
        'payments', 'subscriptions', 'invoices', 'products', 'tickets',
        'messaging', 'activities', 'calendar', 'notifications', 'settings',
        'help', 'reports', 'users'
    ],
    sales: [
        'dashboard', 'leads', 'objectives', 'team', 'clients', 'pipeline',
        'payments', 'subscriptions', 'invoices', 'tickets',
        'messaging', 'activities', 'calendar', 'notifications', 'settings', 'help'
    ],
    support: [
        'dashboard', 'clients', 'invoices', 'tickets',
        'messaging', 'activities', 'calendar', 'notifications', 'settings', 'help'
    ],
    viewer: [
        'dashboard', 'leads', 'clients', 'pipeline', 'objectives', 'team',
        'subscriptions', 'payments', 'invoices', 'products',
        'activities', 'calendar', 'notifications', 'settings', 'help'
    ],
};

export function Guard({ module, children }) {
    const { user } = useAuth();
    
    if (!user) return <Navigate to="/login" />;
    
    const allowedModules = PERMISSIONS_MAP[user.role] || [];
    if (!allowedModules.includes(module)) {
        return <Navigate to="/dashboard" />;
    }
    
    return children;
}
```

### Application dans AppRoutes

```jsx
<Route path="leads" element={<Guard module="leads"><Leads /></Guard>} />
<Route path="tickets" element={<Guard module="tickets"><Tickets /></Guard>} />
<Route path="clients" element={<Guard module="clients"><Clients /></Guard>} />
// ... etc
```

---

## 10. Règles de Visibilité UI

### Sidebar Filter

```jsx
// Dans Sidebar.jsx — filtrer navItems selon le rôle
const roleModuleMap = {
    admin: ['nav.dashboard', 'nav.leads', 'nav.objectives', 'nav.team', 'nav.clients', 'nav.pipeline', 'nav.payments', 'nav.subscriptions', 'nav.messaging', 'nav.tickets', 'nav.reports'],
    sales: ['nav.dashboard', 'nav.leads', 'nav.objectives', 'nav.team', 'nav.clients', 'nav.pipeline', 'nav.payments', 'nav.subscriptions', 'nav.messaging', 'nav.tickets', 'nav.reports'],
    support: ['nav.dashboard', 'nav.clients', 'nav.messaging', 'nav.tickets'],
    viewer: ['nav.dashboard', 'nav.leads', 'nav.objectives', 'nav.team', 'nav.clients', 'nav.pipeline', 'nav.payments', 'nav.subscriptions'],
};

const filteredNavItems = navItems.filter(item => {
    const allowed = roleModuleMap[userRole] || [];
    return allowed.includes(item.key);
});
```

### Masquer Boutons d'Ajout

```jsx
// Conditionner les boutons "Create" partout
{user.role === 'admin' || user.role === 'sales' ? (
    <button onClick={handleCreate}>Ajouter</button>
) : null}
```

---

## 11. Infographic Specification: Comment l'Admin Ajoute les Rôles et Permissions

### Mockup Layout

```
┌─────────────────────────────────────────────────────────────────────────┐
│  🚀 LUXPURE CRM — GUIDE D'ADMINISTRATION DES RÔLES                     │
│                                                                         │
│  ┌─── Step 1 ───┐  ┌─── Step 2 ───────────┐  ┌─── Step 3 ──────────┐  │
│  │              │  │                      │  │                      │  │
│  │ 🔐           │  │ 👥                   │  │ ✨                   │  │
│  │ Admin Login  │──▶│ User Management      │──▶│ Create New User     │  │
│  │              │  │  / Paramètres → Users │  │  → Nom, Email, PW   │  │
│  └──────────────┘  └──────────────────────┘  └──────────────────────┘  │
│         │                       │                       │               │
│         ▼                       ▼                       ▼               │
│  ┌─── Step 4 ────────────────────────────────────────┐                 │
│  │  🎯 SELECT ROLE                                    │                 │
│  │                                                    │                 │
│  │  ┌──────────────┐  ┌──────────────┐               │                 │
│  │  │ 🛡️ Admin     │  │ 💼 Commercial │               │                 │
│  │  │ Full Access  │  │ Sales & CRM  │               │                 │
│  │  └──────────────┘  └──────────────┘               │                 │
│  │  ┌──────────────┐  ┌──────────────┐               │                 │
│  │  │ 🎧 Agent      │  │ 👁️ Viewer    │               │                 │
│  │  │ Support       │  │ Read Only   │               │                 │
│  │  └──────────────┘  └──────────────┘               │                 │
│  └────────────────────────────────────────────────────┘                 │
│         │                                                               │
│         ▼                                                               │
│  ┌─── Step 5 ───────────────────────────────────────────┐               │
│  │  ⚡ AUTOMATICALLY APPLY PERMISSIONS                   │               │
│  │                                                       │               │
│  │  ✅ Leads:    Create / Edit / Delete / View / Export  │               │
│  │  ✅ Clients:  Create / Edit / View                    │               │
│  │  ✅ Tickets:  Create / Reply / Assign                 │               │
│  │  ✅ Pipeline: View / Move                             │               │
│  │  ...and more based on role template                   │               │
│  └───────────────────────────────────────────────────────┘               │
│         │                                                               │
│         ▼                                                               │
│  ┌─── Step 6 ───────────────────────────────────────────┐               │
│  │  🎉 USER CAN ACCESS CRM ACCORDING TO ASSIGNED ROLE    │               │
│  │                                                       │               │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │               │
│  │  │ 🛡️ Admin    │  │ 💼 Commercial│  │ 🎧 Support  │  │               │
│  │  │ Tous modules │  │ Modules métier│  │ Tickets +   │  │               │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │               │
│  │  ┌─────────────┐                                    │               │
│  │  │ 👁️ Viewer  │                                    │               │
│  │  │ Read Only   │                                    │               │
│  │  └─────────────┘                                    │               │
│  └──────────────────────────────────────────────────────┘               │
└─────────────────────────────────────────────────────────────────────────┘
```

### Visual Permissions Section

```
┌─────────────────────────────────────────────────────────────────────────┐
│  📋 PERMISSIONS PAR RÔLE                                                │
│                                                                         │
│  ┌── ADMIN ──────────────────────────────────────────────────────────┐  │
│  │  🛡️ Full Access to ALL Modules                                    │  │
│  │                                                                   │  │
│  │  ✅ Dashboard   ✅ Leads    ✅ Clients   ✅ Pipeline              │  │
│  │  ✅ Objectives  ✅ Team     ✅ Subscriptions ✅ Paiements          │  │
│  │  ✅ Factures    ✅ Produits ✅ Tickets    ✅ Messagerie            │  │
│  │  ✅ Activités   ✅ Calendrier ✅ Notifications ✅ Rapports         │  │
│  │  ✅ Paramètres  ✅ Help     ✅ Users Management                    │  │
│  │                                                                   │  │
│  │  CRUD complet + Export/Import + Gestion des utilisateurs          │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌── COMMERCIAL ─────────────────────────────────────────────────────┐  │
│  │  💼 Sales & CRM Modules                                           │  │
│  │                                                                   │  │
│  │  ✅ Dashboard   ✅ Leads    ✅ Clients   ✅ Pipeline              │  │
│  │  ✅ Objectives  ✅ Team     ✅ Subscriptions ✅ Paiements          │  │
│  │  ✅ Factures    ✅ Produits ✅ Tickets    ✅ Messagerie            │  │
│  │  ✅ Activités   ✅ Calendrier ✅ Notifications ✅ Rapports         │  │
│  │                                                                   │  │
│  │  ❌ Cannot: Delete clients, Cancel subscriptions, Manage users    │  │
│  │  ❌ Cannot: Create objectives, Delete products                    │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌── AGENT SUPPORT ──────────────────────────────────────────────────┐  │
│  │  🎧 Support Modules Only                                         │  │
│  │                                                                   │  │
│  │  ✅ Dashboard   ✅ Clients   ✅ Factures                          │  │
│  │  ✅ Tickets     ✅ Messagerie ✅ Activités                        │  │
│  │  ✅ Calendrier  ✅ Notifications                                  │  │
│  │                                                                   │  │
│  │  ❌ Cannot: Access Leads, Pipeline, Objectives, Team              │  │
│  │  ❌ Cannot: Access Subscriptions, Payments, Products              │  │
│  │  ❌ Cannot: Access Reports                                        │  │
│  │  ❌ Cannot: Create/Delete clients, Manage users                   │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌── VIEWER ─────────────────────────────────────────────────────────┐  │
│  │  👁️ Read-Only Access                                             │  │
│  │                                                                   │  │
│  │  ✅ Dashboard   ✅ Leads    ✅ Clients   ✅ Pipeline              │  │
│  │  ✅ Objectives  ✅ Team     ✅ Subscriptions ✅ Paiements          │  │
│  │  ✅ Factures    ✅ Produits ✅ Activités  ✅ Calendrier            │  │
│  │  ✅ Notifications                                                  │  │
│  │                                                                   │  │
│  │  ❌ Cannot: Create, Edit, or Delete any record                    │  │
│  │  ❌ Cannot: Access Tickets, Messaging, Reports, Users             │  │
│  │  ✅ Can: Export data (Excel/CSV)                                  │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

### UI Components Needed for Implementation

1. **`RoleBadge.jsx`** — Composable displaying colored badge for each role
   - Admin: 🛡️ Indigo/Purple gradient
   - Commercial: 💼 Blue gradient
   - Agent Support: 🎧 Teal gradient
   - Viewer: 👁️ Gray gradient

2. **`PermissionGuard.jsx`** — Wrapper component to conditionally render UI
   ```jsx
   <PermissionGuard permission="leads.create">
     <button>Create Lead</button>
   </PermissionGuard>
   ```

3. **`RoleSelect.jsx`** — Dropdown for selecting roles in user creation form

4. **`SidebarFilter.jsx`** — Logic to filter sidebar nav items by role

5. **`DashboardWidgetFilter.jsx`** — Filter dashboard widgets by role

6. **Admin Permissions Page** — New page at `/settings/permissions` or `/admin/permissions`
   - Table listing all users with their current role
   - Dropdown to change role
   - Visual preview of permissions granted for each role

---

## 12. Résumé Final — Architecture des Rôles

```
                    ┌─────────────────────────────────────┐
                    │         LUXPURE CRM                 │
                    │    Role-Based Access Control         │
                    └─────────────────────────────────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              │                     │                     │
              ▼                     ▼                     ▼
     ┌────────────────┐   ┌────────────────┐   ┌────────────────┐
     │    FRONTEND     │   │  API LARAVEL   │   │   DATABASE     │
     │                 │   │                │   │                │
     │ Route Guards    │   │ Middleware     │   │ roles          │
     │ Sidebar Filter  │──▶│ CheckPermission│──▶│ permissions    │
     │ UI Guards       │   │ Policy (Ticket)│   │ role_has_perms │
     │ Button Visibility│  │ Controller Gate│   │ user_has_roles │
     └────────────────┘   └────────────────┘   └────────────────┘
```

**4 Rôles distincts** | **~50 Permissions** | **18 Modules** | **3 Couches de Sécurité** (Frontend → API → DB)
