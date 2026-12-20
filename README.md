# 🎧 Rhyon
 
> **Breezy** is the internal codename for **Rhyon**. The repository, solution and project folders keep the name Breezy.
 
![.NET 8](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Azure Blob Storage](https://img.shields.io/badge/Azure%20Blob%20Storage-0078D4?logo=microsoftazure&logoColor=white)
 
Rhyon is a desktop app for music producers. It keeps the version history of your DAW projects, organizes your samples into sound packs, and lets you collaborate with other producers in shared sessions.
 
---
 
## 💡 The problem
 
Producers save files like `track_final_v2_REAL_final.flp`, keep samples scattered across folders, and swap audio over chats and file-sharing links where nothing stays organized. Rhyon puts project versions, samples and collaboration in one place.
 
---
 
## ✨ Features
 
### 📁 Project versioning
- Upload DAW projects and keep their full version history.
- Each version gets a SHA-256 fingerprint, so the same file can't be uploaded twice.
- Each version can have a changelog.
 
### 🎛️ Sound packs
- Group samples by genre, mood and category.
- Audio duration is detected automatically.
- Export a pack as a ZIP archive.
 
### 🤝 Collaboration sessions
- Join a session with a 6-character code.
- Two session types:
  - **Curated:** only the owner sees the submissions.
  - **Collaborative:** everyone sees everything.
- Participation history is kept. Leaving, removal and archiving are stored as state, not deleted.
 
### 🔐 Security
- JWT authentication, with passwords hashed using BCrypt.
- Ownership of every resource is checked on the server.
 
---
 
## 🛠️ Tech stack
 
| Area | Technologies |
|---|---|
| Desktop app | Tauri 2, React, TypeScript |
| Backend | .NET 8, ASP.NET Core, MediatR |
| Database | PostgreSQL, Entity Framework Core |
| Storage | Azure Blob Storage (Azurite locally) |
| Auth | JWT, BCrypt |
| Testing | xUnit |
 
---
 
## 🏗️ Architecture
 
Clean Architecture with four layers and CQRS through MediatR: commands change state, queries only read.
 
```
breezy-frontend (Tauri + React)
        │  REST + JWT
        ▼
Breezy.Api            controllers, middleware
        │  MediatR: commands / queries
        ▼
Breezy.Application    handlers, DTOs, interfaces
        │
        ▼
Breezy.Domain         entities, value objects, domain rules
        ▲
        │
Breezy.Infrastructure EF Core + PostgreSQL, Azure Blob Storage
```
 
---
 
## 🔍 Engineering highlights
 
1. **IDOR vulnerability audit and fix.** Endpoints used to accept a user ID from the request. Controllers now read the user from the JWT `sub` claim through a shared base controller, and handlers check ownership of every resource.
2. **Request DTOs separated from commands.** Fields the server controls, such as the owner ID, are no longer bound from the HTTP body, so clients can't set them.
3. **EF Core change-tracking pitfalls.** Adding children to tracked aggregates produced UPDATEs instead of INSERTs and concurrency exceptions. Fixed with explicit `Add…Async` repository methods and correct `Include` usage.
4. **Domain bugs.** Version numbering created duplicate v1 entries, and an inverted participant check rejected real participants. Both are fixed and covered by unit tests.
5. **History-preserving design.** Leaving, removal and archiving are stored as state on the participant record instead of deleting it.
 
---
 
## 📂 Project structure
 
```
Breezy/
├── Breezy.Api/              # controllers, middleware, Program.cs
├── Breezy.Application/      # commands, queries, handlers, DTOs, interfaces
├── Breezy.Domain/           # entities, value objects, domain rules
├── Breezy.Infrastructure/   # EF Core, repositories, Azure Blob, migrations
├── Breezy.Tests/            # unit and integration tests
└── breezy-frontend/         # Tauri + React desktop app
    ├── src/                 # pages/, components/, context/, utils/
    └── src-tauri/           # native desktop shell
```
 
---
 
## 🗺️ Roadmap
 
**Core**
- [ ] **Automatic versioning:** a file watcher detects saves in the DAW and offers a new version with a changelog.
- [ ] **Background export queue** for ZIP exports, with parallel downloads.
- [ ] **Notifications:** real-time updates with SignalR and native desktop notifications.
- [ ] **Email submissions:** a unique email address per session for public sample calls.
- [ ] **Storage management:** favorite submissions, move them into a pack, clean up closed sessions.
- [ ] **Audio playback and waveforms** in the app.
- [ ] **Refresh tokens** and secure token storage in the OS keychain.
- [ ] **Cloud deployment** on Azure, with CI/CD through GitHub Actions.
 
**Community and AI**
- [ ] **Clubs:** producer communities with only the features producers actually use.
- [ ] **Marketplace:** sell sample packs, or buy single sounds without buying the whole pack.
- [ ] **Genre detection:** a local AI model that recognizes at least 10 music genres.
- [ ] **Similar sounds assistant:** send a sample and get sounds with a similar vibe.
 
---
 
## ⚖️ License and copyright
 
Copyright © 2026 Ștefan Galiț. All rights reserved.
 
This repository is public **for portfolio and evaluation purposes only**. You may read the code and review the project.
 
Without prior written permission, you may not:
- copy or redistribute the code;
- use the code, or anything derived from it, in other projects;
- publish, sell or deploy the app or a modified version of it.
 
For licensing, collaboration or any other use, contact the author.
 
---
 
## 👤 Author
 
**Ștefan Galiț**, Junior .NET Developer
[GitHub](https://github.com/gstefan-dev) · [LinkedIn](https://www.linkedin.com/in/stefan-galit/)
 
