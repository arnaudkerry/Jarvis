# Jarvis

Application web pour organiser les programmes de chants d'une chorale : assignation de dirigeants, remplaçants par voix (soprano, alto, ténor, basse), accès lecture pour tous les chantres, modifications réservées aux dirigeants, et notifications en temps réel.

## Fonctionnalités

- **Programmes** — listes de chants par événement (culte, répétition, etc.)
- **Dirigeants** — un dirigeant assigné par chant
- **Remplaçants** — un backup par voix, filtré selon les voix déclarées par chaque chantre
- **Rôles** — chantre (lecture), dirigeant (modification), administrateur (gestion des rôles)
- **Notifications** — alertes in-app + notification navigateur lors des modifications

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- [Supabase](https://supabase.com/) — auth, PostgreSQL, Realtime
- Tailwind CSS

## Pour démarrer (Windows)

### Prérequis

- [Node.js](https://nodejs.org/) 20+ (LTS recommandé)
- Un compte gratuit sur [supabase.com](https://supabase.com)
- PowerShell ou l’**Invite de commandes (cmd)**

### 1. Ouvrir le projet

```powershell
cd C:\Users\kerry\Jarvis
```

### 2. Installer les dépendances

Dans **PowerShell**, utilisez `npm.cmd` (évite l’erreur « exécution de scripts désactivée ») :

```powershell
npm.cmd install
```

Dans **cmd**, la commande classique suffit :

```cmd
npm install
```

> **Erreur `PSSecurityException` avec `npm` ?**  
> Soit utilisez toujours `npm.cmd` à la place de `npm`, soit autorisez les scripts une fois pour votre compte :
>
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```
>
> Fermez puis rouvrez le terminal.

### 3. Créer le projet Supabase

1. Allez sur [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**
2. Ouvrez **SQL Editor** → **New query**
3. Copiez-collez tout le contenu de `supabase/migrations/001_initial_schema.sql` et cliquez **Run**
4. Allez dans **Authentication** → **Providers** → activez **Email** (connexion par mot de passe)
5. Allez dans **Project Settings** → **API** et notez :
   - **Project URL**
   - **anon public** (clé publique)

### 4. Configurer les variables d’environnement

**PowerShell :**

```powershell
Copy-Item .env.local.example .env.local
notepad .env.local
```

**cmd :**

```cmd
copy .env.local.example .env.local
notepad .env.local
```

Renseignez les deux valeurs :

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Enregistrez et fermez le fichier.

### 5. Lancer l’application

**PowerShell :**

```powershell
npm.cmd run dev
```

**cmd :**

```cmd
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

### 6. Premier compte

1. Cliquez **S'inscrire**
2. Créez votre compte (nom, email, mot de passe, voix)
3. Le **premier inscrit** devient **administrateur** automatiquement
4. Depuis **Profil**, promouvez les dirigeants en rôle **Dirigeant**
5. Invitez les autres chantres à s’inscrire sur la même URL

### Commandes utiles

| Action | PowerShell | cmd |
|--------|------------|-----|
| Dev local | `npm.cmd run dev` | `npm run dev` |
| Build production | `npm.cmd run build` | `npm run build` |
| Arrêter le serveur | `Ctrl + C` dans le terminal | idem |

## Installation (autres OS)

```bash
cd Jarvis
npm install
cp .env.local.example .env.local
# Configurer Supabase (étapes 3–4 ci-dessus)
npm run dev
```

## Déploiement

Déployez sur [Vercel](https://vercel.com) en ajoutant les mêmes variables d'environnement Supabase.

## Structure

```
src/
  app/(app)/          # Pages authentifiées
  components/         # UI (ProgramEditor, notifications…)
  lib/                # Supabase, auth, types
supabase/migrations/  # Schéma SQL à exécuter une fois
```
