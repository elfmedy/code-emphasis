import { Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { codeBlocks } from './markup';

export const plainCodeTab = Prec.highest(keymap.of([{
  key: 'Tab',
  run(view) {
    const { state } = view;
    const { selection, doc } = state;
    if (state.readOnly || !state.facet(EditorView.editable) || view.composing ||
        selection.ranges.length !== 1 || !selection.main.empty) return false;

    const pos = selection.main.head;
    // A closed block ends at the start of its closing fence. An open one includes EOF.
    const inPlainCode = codeBlocks(doc.toString()).some(({ language, from, to }) =>
      language === '' && pos >= from && (pos < to || (pos === to && to === doc.length)));
    if (!inPlainCode) return false;

    view.dispatch({ ...state.replaceSelection('    '), scrollIntoView: true, userEvent: 'input' });
    return true;
  },
}]));
