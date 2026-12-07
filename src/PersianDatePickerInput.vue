<script>
import {computed, defineAsyncComponent, defineComponent, nextTick, onMounted, ref, watch} from 'vue';
import {fieldProps, useField} from './composables/useField.js';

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
  components: {Vue3PersianDatetimePicker},
  emits: ['update:modelValue', 'change', 'open', 'close'],
  props: {
    ...fieldProps,
    calendar: {type: String, default: 'date'},
    view: {type: String, default: 'date'},
    min: {type: String, default: null},
    max: {type: String, default: null},
    range: {type: Boolean, default: false},
    /** 'auto' | 'fa' | 'en' */
    locale: {type: String, default: 'auto'},
    format: {type: String, default: 'jYYYY/jMM/jDD'},
    inputFormat: {type: String, default: null},
    editable: {type: Boolean, default: false},
    clearable: {type: Boolean, default: true},
    simple: {type: Boolean, default: false},
    placeholder: {type: String, default: null},
    inputClass: {type: String, default: 'fanum'},
    pickerOptions: {type: Object, default: () => ({})},
  },
  setup(props, {emit, expose}) {
    const field = useField(props, emit);
    const inputID = field.inputId;
    const inputEl = ref(null);
    const showCalendar = ref(false);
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

    expose({clear: () => (field.model.value = null)});

    function syncInput() {
      nextTick(() => {
        const el = inputEl.value;
        const v = field.model.value;
        if (el && typeof v === 'string' && el.value !== v) el.value = v;
      });
    }

    watch(() => field.model.value, syncInput);

    return {...field, inputID, inputEl, ready, resolvedLocale, showCalendar, syncInput};
  },
  methods: {
    clearField() {
      this.model = null;
    },
    clickShowCalendar() {
      if(this.editable) {
        this.showCalendar = true;
      }
    },
  }
});
</script>

<template>
  <div>
    <label class="form-control form-adorn form-persian-datepicker form-adorn-end">
      <span type="button" @click.prevent="clearField" title="حذف" class="form-adorn-icon" aria-hidden="true" v-if="clearable && model">
        <svg width="800px" height="800px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14.5 9.50002L9.5 14.5M9.49998 9.5L14.5 14.5" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
          <path
              d="M7 3.33782C8.47087 2.48697 10.1786 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 10.1786 2.48697 8.47087 3.33782 7"
              stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </span>
      <span @click="clickShowCalendar" title="انتخاب تاریخ" class="form-adorn-icon" aria-hidden="true">
        <svg width="800px" height="800px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
              d="M14 22H10C6.22876 22 4.34315 22 3.17157 20.8284C2 19.6569 2 17.7712 2 14V12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C22 6.34315 22 8.22876 22 12V14C22 17.7712 22 19.6569 20.8284 20.8284C20.1752 21.4816 19.3001 21.7706 18 21.8985"
              stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M7 4V2.5" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M17 4V2.5" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M21.5 9H16.625H10.75M2 9H5.875" stroke="#1C274C" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M18 17C18 17.5523 17.5523 18 17 18C16.4477 18 16 17.5523 16 17C16 16.4477 16.4477 16 17 16C17.5523 16 18 16.4477 18 17Z" fill="#1C274C"/>
          <path d="M18 13C18 13.5523 17.5523 14 17 14C16.4477 14 16 13.5523 16 13C16 12.4477 16.4477 12 17 12C17.5523 12 18 12.4477 18 13Z" fill="#1C274C"/>
          <path d="M13 17C13 17.5523 12.5523 18 12 18C11.4477 18 11 17.5523 11 17C11 16.4477 11.4477 16 12 16C12.5523 16 13 16.4477 13 17Z" fill="#1C274C"/>
          <path d="M13 13C13 13.5523 12.5523 14 12 14C11.4477 14 11 13.5523 11 13C11 12.4477 11.4477 12 12 12C12.5523 12 13 12.4477 13 13Z" fill="#1C274C"/>
          <path d="M8 17C8 17.5523 7.55228 18 7 18C6.44772 18 6 17.5523 6 17C6 16.4477 6.44772 16 7 16C7.55228 16 8 16.4477 8 17Z" fill="#1C274C"/>
          <path d="M8 13C8 13.5523 7.55228 14 7 14C6.44772 14 6 13.5523 6 13C6 12.4477 6.44772 12 7 12C7.55228 12 8 12.4477 8 13Z" fill="#1C274C"/>
        </svg>
      </span>
      <input
          :id="inputID"
          ref="inputEl"
          type="text"
          autocomplete="off"
          :name="name"
          :class="[inputClass, 'form-ghost', { 'is-invalid': isInvalid }]"
          :placeholder="placeholder"
          :disabled="isDisabled || readonly"
      />
    </label>
    <Vue3PersianDatetimePicker
        v-if="ready"
        v-model="model"
        :custom-input="'#' + inputID"
        :type="calendar"
        :view="view"
        :min="min"
        :max="max"
        :show="showCalendar"
        :range="range"
        :locale="resolvedLocale"
        :format="format"
        :input-format="inputFormat || format"
        :disabled="isDisabled || readonly"
        :editable="editable"
        :clearable="clearable"
        :simple="simple"
        jumpminute="15"
        :roundminute="true"
        :show-now-btn="true"
        :auto-submit="true"
        v-bind="pickerOptions"
        @open="$emit('open')"
        @vue:mounted="syncInput"
        @close="() => {
          showCalendar = false
          $emit('close')
        }"
    />
  </div>
</template>
<style>
.form-persian-datepicker .form-adorn-icon {
  pointer-events: auto !important;
  cursor: pointer !important;

}
</style>