<script>
import { computed, defineComponent, nextTick } from 'vue';
import { fieldProps, useField } from './composables/useField.js';
import { toEnglishDigits } from './utils/digits.js';

const MAX_DIGITS = 16;

/** Keeps digits only (Persian/Arabic digits are converted); spaces and dashes are removed. */
export function cleanCard(input) {
  return toEnglishDigits(input).replace(/\D/g, '').slice(0, MAX_DIGITS);
}

/** 6037991712345678 -> "6037 9917 1234 5678" */
export function formatCard(digits) {
  return (digits.match(/.{1,4}/g) ?? []).join(' ');
}

/**
 * 16-digit bank card number input. The user sees "6037 9917 1234 5678", the form value is the digits
 * only. The value is a string: 16 digits can exceed Number.MAX_SAFE_INTEGER and a leading zero must be kept.
 */
export default defineComponent({
  name: 'CreditCardInput',
  emits: ['update:modelValue', 'change', 'input', 'focus', 'blur'],
  props: {
    ...fieldProps,
    placeholder: { type: String, default: null },
    inputClass: { type: [String, Array, Object], default: null },
    size: { type: String, default: null },
  },
  setup(props, { emit }) {
    const field = useField(props, emit);

    const digits = computed(() => cleanCard(field.model.value ?? ''));
    const displayValue = computed(() => formatCard(digits.value));
    const sizeClass = computed(() => (props.size ? `form-control-${props.size}` : null));

    function caretFor(formatted, count) {
      if (count === 0) return 0;
      let seen = 0;
      for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i]) && ++seen === count) return i + 1;
      }
      return formatted.length;
    }

    function onInput(event) {
      const el = event.target;
      const caret = el.selectionStart ?? el.value.length;
      const before = cleanCard(el.value.slice(0, caret)).length;

      const next = cleanCard(el.value);
      const formatted = formatCard(next);

      field.model.value = next;
      el.value = formatted; // drop rejected characters

      if (document.activeElement === el) {
        const pos = caretFor(formatted, before);
        nextTick(() => el.setSelectionRange(pos, pos));
      }

      emit('input', next, event);
    }

    // Backspace right after a space would otherwise be swallowed by re-formatting
    function onKeydown(event) {
      if (event.key !== 'Backspace') return;
      const el = event.target;
      if (el.selectionStart !== el.selectionEnd) return;
      const pos = el.selectionStart ?? 0;
      if (pos > 0 && el.value[pos - 1] === ' ') el.setSelectionRange(pos - 1, pos - 1);
    }

    function onChange(event) {
      field.emitChange(digits.value, event);
    }

    return { ...field, displayValue, sizeClass, onInput, onKeydown, onChange };
  },
});
</script>

<template>
  <input
      :name="name"
      :id="inputId"
      :value="displayValue"
      :placeholder="placeholder ?? '0000 0000 0000 0000'"
      :required="required"
      :readonly="readonly"
      :disabled="isDisabled"
      :aria-invalid="isInvalid || undefined"
      type="text"
      inputmode="numeric"
      autocomplete="cc-number"
      dir="ltr"
      class="form-control text-start"
      :class="[sizeClass, inputClass, { 'is-invalid': isInvalid }]"
      @input="onInput"
      @keydown="onKeydown"
      @change="onChange"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
  />
</template>