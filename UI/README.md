# Bingo Club

An Angular UI for the two 6-by-6 bingo cards in `Documents`. Select a card and
click squares as questions are asked. Six marked squares in a row, column, or
diagonal make bingo. Click a marked square to undo it or reset the current card.
Marks are kept separately while switching cards and are cleared on page reload.

The card text is transcribed from the source images into `src/app/cards.ts`.
Changes to the images or additional cards must also be reflected in the app.

## Run locally

```sh
npm install
npm start
```

Open the address printed by the development server (usually
`http://localhost:4200/`).

Run `npm test -- --watch=false` for the tests and `npm run build` for a
production build.
