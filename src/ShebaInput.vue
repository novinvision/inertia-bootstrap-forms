<script>
import {computed, defineComponent, nextTick} from 'vue';
import {fieldProps, useField} from './composables/useField.js';
import {toEnglishDigits} from './utils/digits.js';

const MAX_DIGITS = 24;

/** Removes a leading "IR", spaces, dashes and any non-digit; Persian/Arabic digits are converted. */
export function cleanSheba(input) {
  return toEnglishDigits(input)
      .replace(/^\s*ir/i, '')
      .replace(/\D/g, '')
      .slice(0, MAX_DIGITS);
}

/** 062960000000100324200001 -> "IR06 2960 0000 0010 0324 2000 01" */
export function formatSheba(digits, prefix = true) {
  if (!digits) return '';
  const groups = [digits.slice(0, 2), ...(digits.slice(2).match(/.{1,4}/g) ?? [])];
  if (prefix) groups[0] = `${groups[0]}`;
  return groups.join(' ');
}

/**
 * IBAN (Sheba) input. The user sees "IR06 2960 0000 …", the form value is the digits only
 * (without "IR", spaces or dashes). The value is a string: 24 digits do not fit into a JS number
 * without losing precision, and a leading zero must be kept.
 */
export default defineComponent({
  name: 'ShebaInput',
  emits: ['update:modelValue', 'change', 'input', 'focus', 'blur'],
  props: {
    ...fieldProps,
    placeholder: {type: String, default: null},
    /** Show "IR" at the start of the formatted value. */
    prefix: {type: Boolean, default: true},
    inputClass: {type: [String, Array, Object], default: null},
    size: {type: String, default: null},
  },
  setup(props, {emit}) {
    const field = useField(props, emit);

    const digits = computed(() => cleanSheba(field.model.value ?? ''));
    const displayValue = computed(() => formatSheba(digits.value, props.prefix));
    const sizeClass = computed(() => (props.size ? `form-control-${props.size}` : null));
    const placeholderText = computed(
        () => props.placeholder ?? formatSheba('000000000000000000000000', props.prefix)
    );

    function caretFor(formatted, count) {
      if (count === 0) return props.prefix && formatted ? 2 : 0;
      let seen = 0;
      for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i]) && ++seen === count) return i + 1;
      }
      return formatted.length;
    }

    function onInput(event) {
      const el = event.target;
      const caret = el.selectionStart ?? el.value.length;
      const before = cleanSheba(el.value.slice(0, caret)).length;

      const next = cleanSheba(el.value);
      const formatted = formatSheba(next, props.prefix);

      field.model.value = next;
      el.value = formatted; // drop characters that were rejected

      if (document.activeElement === el) {
        const pos = caretFor(formatted, before);
        nextTick(() => el.setSelectionRange(pos, pos));
      }

      emit('input', next, event);
    }

    // Backspace right after a space / dash would otherwise be swallowed by re-formatting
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

    return {...field, displayValue, sizeClass, placeholderText, onInput, onKeydown, onChange};
  },
});
</script>

<template>
  <div class="input-group" dir="ltr">
    <span class="input-group-text" :id="inputId + 'prefix'">
      <slot>
        IR
      </slot>
    </span>
    <input
        :name="name"
        :id="inputId"
        :value="displayValue"
        :placeholder="placeholderText"
        :required="required"
        :readonly="readonly"
        :disabled="isDisabled"
        :aria-invalid="isInvalid || undefined"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        dir="ltr"
        class="form-control text-start"
        :class="[sizeClass, inputClass, { 'is-invalid': isInvalid }]"
        @input="onInput"
        @keydown="onKeydown"
        @change="onChange"
        @focus="$emit('focus', $event)"
        @blur="$emit('blur', $event)"
    />
  </div>
</template>