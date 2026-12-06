<script>
import { computed, defineAsyncComponent, defineComponent, onMounted, ref, watch } from 'vue';
import { fieldProps, useField } from './composables/useField.js';

const Vue3PersianDatetimePicker = defineAsyncComponent(() => import('vue3-persian-datetime-picker'));

/** Detects Persian from the page (lang / dir) or the browser language. Client-only. */
function detectLocale() {
  if (typeof document === 'undefined') return 'en';

  const html = document.documentElement;
  const lang = (html.getAttribute('lang') || '').toLowerCase();
  const dir = (html.getAttribute('dir') || document.body?.getAttribute('dir') || '').toLowerCase();
  if (lang) return lang.startsWith('fa') ? 'fa' : dir === 'rtl' && !lang ? 'fa' : 'en';
  if (dir === 'rtl') return 'fa';

  const nav = (typeof navigator !== 'undefined' && navigator.language) || '';
  return nav.toLowerCase().startsWith('fa') ? 'fa' : 'en';
}

export default defineComponent({
  name: 'PersianDatePickerInput',
  components: { Vue3PersianDatetimePicker },
  emits: ['update:modelValue', 'change', 'open', 'close'],
  props: {
    ...fieldProps,
    calendar: { type: String, default: 'date' },
    view: { type: String, default: 'date' },
    min: { type: String, default: null },
    max: { type: String, default: null },
    range: { type: Boolean, default: false },
    /** 'auto' | 'fa' | 'en' */
    locale: { type: String, default: 'auto' },
    format: { type: String, default: 'jYYYY/jMM/jDD' },
    inputFormat: { type: String, default: null },
    placeholder: { type: String, default: null },
    inputClass: { type: String, default: 'form-control fanum' },
    pickerOptions: { type: Object, default: () => ({}) },
  },
  setup(props, { emit, expose }) {
    const field = useField(props, emit);
    const ready = ref(false);
    const detected = ref('en'); // identical on server and client until mounted

    onMounted(() => {
      detected.value = detectLocale();
      ready.value = true; // the picker needs the DOM, so it is never rendered during SSR
    });

    const resolvedLocale = computed(() => (props.locale === 'auto' ? detected.value : props.locale));

    watch(
        () => field.model.value,
        (now, before) => emit('change', now, before)
    );

    expose({ clear: () => (field.model.value = null) });

    return { ...field, ready, resolvedLocale };
  },
});
</script>

<template>
  <Vue3PersianDatetimePicker
      v-if="ready"
      v-model="model"
      :name="name"
      :id="inputId"
      :type="calendar"
      :view="view"
      :min="min"
      :max="max"
      :range="range"
      :locale="resolvedLocale"
      :format="format"
      :input-format="inputFormat || format"
      :placeholder="placeholder"
      :disabled="isDisabled || readonly"
      :input-class="[inputClass, { 'is-invalid': isInvalid }]"
      editable
      jumpminute="15"
      :roundminute="true"
      :show-now-btn="true"
      :auto-submit="true"
      v-bind="pickerOptions"
      @open="$emit('open')"
      @close="$emit('close')"
  />
  <input v-else type="text" class="form-control" :class="{ 'is-invalid': isInvalid }" :placeholder="placeholder" disabled />
</template>
<style>
.vpd-input-group .vpd-icon-btn{
  position: absolute;
  top: 5px;
  bottom: 5px;
  right: 5px;
  background-color: var(--control-border-color, var(--bs-control-border-color, #eee)) !important;
  border-radius: var(--radius, var(--bs-btn-input-border-radius, .5rem));
  transition: all ease 0.3s;
}

.vpd-input-group .vpd-icon-btn:hover{
  background-color: var(--bg-secondary, var(--bs-secondary, #ccc)) !important;
  border-radius: var(--radius, var(--bs-btn-input-border-radius, .5rem));
}

.vpd-input-group .vpd-icon-btn svg{
  fill: var(--fs-body, var(--bs-body-color, #333)) !important;
}

.vpd-input-group input{
  border-radius: var(--radius, var(--bs-btn-input-border-radius, .5rem)) !important;
  border: var(--control-border-width) solid var(--control-border-color) !important;
}
</style>