import { createContext, useContext } from 'react'

const en = {
  lang: 'en',
  tagline: 'Cutting plans for woodworkers',
  otherLang: 'Français',
  darkTheme: 'Dark theme',
  lightTheme: 'Light theme',
  panel: 'Panel',
  parts: 'Parts',
  length: 'Length',
  width: 'Width',
  blade: 'Blade',
  name: 'Name',
  quantity: 'Qty',
  grain: 'Grain',
  add: 'Add a part',
  remove: (mark: string) => `Remove part ${mark}`,
  formNote: 'Sizes are in millimetres. Tick “Grain” if the part must follow the wood grain.',
  plan: 'Cutting plan',
  panels: 'Panels',
  waste: 'Waste',
  largestOffcut: 'Largest offcut',
  panelTitle: (number: number) => `Panel ${number}`,
  partCount: (count: number) => (count > 1 ? `${count} parts` : `${count} part`),
  planNote: 'The wood grain runs from left to right. Hatched areas are offcuts.',
  offline: 'The server does not respond. Change a value to try again.',
  incomplete: 'Fill in the empty fields to update the plan.',
  partError: 'This part must measure at least 1 mm and fit on the panel.',
  errors: {
    panel: 'The panel must measure between 1 and 10,000 mm.',
    kerf: 'The blade must be between 0 and 20 mm thick.',
    parts: 'Each part needs a quantity of at least 1, for 500 parts at most in total.',
  },
  example: ['Side', 'Shelf', 'Top and bottom', 'Door', 'Drawer bottom'],
}

export type Texts = typeof en

const fr: Texts = {
  lang: 'fr',
  tagline: 'Plans de découpe pour le travail du bois',
  otherLang: 'English',
  darkTheme: 'Thème sombre',
  lightTheme: 'Thème clair',
  panel: 'Panneau',
  parts: 'Pièces',
  length: 'Longueur',
  width: 'Largeur',
  blade: 'Lame',
  name: 'Nom',
  quantity: 'Qté',
  grain: 'Fil',
  add: 'Ajouter une pièce',
  remove: (mark) => `Retirer la pièce ${mark}`,
  formNote: 'Les cotes sont en millimètres. Cochez « Fil » si la pièce doit suivre le fil du bois.',
  plan: 'Plan de découpe',
  panels: 'Panneaux',
  waste: 'Perte',
  largestOffcut: 'Plus grande chute',
  panelTitle: (number) => `Panneau ${number}`,
  partCount: (count) => (count > 1 ? `${count} pièces` : `${count} pièce`),
  planNote: 'Le fil du bois va de gauche à droite. Les zones hachurées sont les chutes.',
  offline: 'Le serveur ne répond pas. Modifiez une valeur pour réessayer.',
  incomplete: 'Remplissez les champs vides pour mettre le plan à jour.',
  partError: 'Cette pièce doit mesurer au moins 1 mm et tenir dans le panneau.',
  errors: {
    panel: 'Le panneau doit mesurer entre 1 et 10 000 mm.',
    kerf: 'La lame doit faire entre 0 et 20 mm d’épaisseur.',
    parts: 'Chaque pièce doit avoir une quantité d’au moins 1, pour 500 pièces au total maximum.',
  },
  example: ['Côté', 'Étagère', 'Dessus, dessous', 'Porte', 'Fond de tiroir'],
}

export const texts = { en, fr }
export type Lang = keyof typeof texts

export const TextsContext = createContext<Texts>(en)
export const useTexts = () => useContext(TextsContext)
