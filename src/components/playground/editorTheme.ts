import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

const chrome = EditorView.theme(
  {
    '&': { height: '100%', color: '#f3ecff', backgroundColor: '#16131d', fontSize: '15px' },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
    '.cm-content': { caretColor: '#ffcb3d', padding: '12px 0' },
    '.cm-cursor': { borderLeftColor: '#ffcb3d', borderLeftWidth: '2px' },
    '.cm-gutters': { backgroundColor: '#16131d', color: '#8a7ba6', border: 'none' },
    '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: '#ffffff0d' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#5b4186 !important' },
    '.cm-tooltip': { backgroundColor: '#34244d', border: 'none', borderRadius: '10px', overflow: 'hidden' },
    '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: '#5b4186' },
    '&.cm-focused .cm-matchingBracket': { backgroundColor: '#5b4186' },
  },
  { dark: true },
)

const colors = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword], color: '#ff9ecb' },
  { tag: [t.tagName, t.definitionKeyword], color: '#ff9ecb' },
  { tag: [t.string, t.attributeValue], color: '#b6ec8f' },
  { tag: [t.number, t.bool, t.unit, t.color, t.atom, t.null], color: '#ffcb3d' },
  { tag: [t.className, t.attributeName, t.propertyName], color: '#8fdcff' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#c9b3ff' },
  { tag: [t.comment], color: '#a394bd', fontStyle: 'italic' },
  { tag: [t.angleBracket, t.punctuation, t.bracket], color: '#bfb1d6' },
])

export const editorTheme = [chrome, syntaxHighlighting(colors)]
