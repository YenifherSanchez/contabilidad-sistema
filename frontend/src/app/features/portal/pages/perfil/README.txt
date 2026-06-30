This file documents local changes to perfil.component.ts UI behavior:

- When no cliente is found by userId, the component now fetches all clients and tries to match by the authenticated user's email.
- If a client with the same email exists but is not linked via `userId`, the UI shows a message and actions:
  - For ADMIN/CONTADOR: a "Vincular a este usuario" button that calls `updateCliente` to set `userId`.
  - For USUARIO: a "Solicitar vinculación" button that opens the default mail client with a prefilled message to the admin and copies the request text to clipboard.

Rationale: backend linking can be missing when admin created a client without assigning the existing user. This improves UX without backend changes; admins can still use the admin clients UI to perform linking.
