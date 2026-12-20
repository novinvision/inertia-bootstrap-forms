<script setup>
import {computed, onMounted, reactive, ref, watch} from 'vue';
import {fieldProps, useField} from './composables/useField.js';
import {toEnglishDigits} from './utils/digits.js';              // همان toEnglishDigits پکیج
import {useI18n} from './i18n.js';
import ComboboxInput from './ComboboxInput.vue';
import {countries, byIso, matchDial, DEFAULT_COUNTRY} from './countries.js';

defineOptions({name: 'MobileInput', inheritAttrs: false});

const props = defineProps({
  ...fieldProps,
  name: {type: String, default: 'mobile'},
  placeholder: {type: String, default: null},
  readonly: {type: Boolean, default: false},
  required: {type: Boolean, default: false},
  showFlag: {type: Boolean, default: true},
  showSelectedDial: {type: Boolean, default: true},
  defaultCountry: {type: String, default: DEFAULT_COUNTRY},
  flagUrl: {type: String, default: 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3/{code}.svg'},
  size: {type: String, default: null},
  locale: {type: String, default: null},
});
const emit = defineEmits(['update:modelValue', 'change', 'input', 'focus', 'blur', 'country-change']);

const {t} = useI18n(() => props.locale);
const {model, inputId, isInvalid, isDisabled, emitChange, standalone} = useField(props, emit);

const rtl = ref(false);
onMounted(() => {
  rtl.value = document.documentElement.dir === 'rtl' || document.documentElement.lang?.startsWith('fa');
});
const isFa = computed(() => props.locale === 'fa' || (!props.locale || props.locale === 'auto') && rtl.value);

const countryKey = computed(() => props.countryName || `${props.name}_country`);

const cf = useField(reactive({name: countryKey}), () => {
});
if (!standalone.value && !cf.model.value) cf.model.value = props.defaultCountry;

const localIso = ref(props.defaultCountry);
const iso = computed({
  get: () => (standalone.value ? localIso.value : (cf.model.value || localIso.value)),
  set: (v) => {
    localIso.value = v;
    if (!standalone.value) cf.model.value = v;
  },
});
const display = ref('');
let lastEmitted;

const country = computed(() => byIso(iso.value) ?? byIso(DEFAULT_COUNTRY));
const flag = (c) => props.flagUrl.replace('{code}', c.iso);
const label = (c) => (isFa.value ? c.fa : c.en);

const options = computed(() => countries.map((c) => ({
  id: c.iso,
  name: `${label(c)} +${c.dial}`, // جستجو هم با نام هم با پیش‌شماره کار می‌کند
  c,
})));

const cleanDigits = (s) => toEnglishDigits(s).replace(/\D/g, '');

function build() {
  // صفر ابتدای شماره (trunk prefix) در فرمت E.164 حذف می‌شود؛ ایتالیا استثناست
  const n = country.value.iso === 'it' ? display.value : display.value.replace(/^0+/, '');
  return n ? `+${country.value.dial}${n}` : '';
}

function commit(event) {
  const v = build();
  lastEmitted = v;
  model.value = v;
  emitChange(v, event);
}

function setCountry(c) {
  if (c && c.iso !== iso.value) {
    iso.value = c.iso;
    emit('country-change', c);
  }
}

function onInput(e) {
  const raw = toEnglishDigits(e.target.value).replace(/[\s\-().]/g, '');
  const intl = raw.startsWith('+') || raw.startsWith('00');
  const digits = cleanDigits(raw);

  if (intl) {
    const c = matchDial(raw.startsWith('+') ? digits : digits.slice(2));
    const body = raw.startsWith('+') ? digits : digits.slice(2);
    if (c) {
      setCountry(c);
      display.value = body.slice(c.dial.length);
    } else {
      display.value = raw.startsWith('+') ? `+${body}` : digits;
      e.target.value = display.value;
      emit('input', '', e);
      return;
    }
  } else {
    display.value = digits;
  }
  e.target.value = display.value; // اگر رشته تغییری نکرد هم DOM همگام بماند
  emit('input', build(), e);
  commit(e);
}

function onCountry(iso2) {
  setCountry(byIso(iso2));
  commit();
}

// همگام‌سازی از بیرون (reset، مقدار اولیه، تغییر formData)
watch(() => model.value, (v) => {
  v = String(v ?? '');
  if (v === lastEmitted) return;
  lastEmitted = v;
  if (v.startsWith('+')) {
    const d = cleanDigits(v);
    const c = matchDial(d);
    if (c) {
      setCountry(c);
      display.value = d.slice(c.dial.length);
      return;
    }
  }
  display.value = cleanDigits(v);
  if (!v) iso.value = props.defaultCountry;
}, {immediate: true});
</script>

<template>
  <div class="input-group input-group-mobile-input fanum" :class="[size && `input-group-${size}`, { 'is-invalid': isInvalid }]" dir="ltr">
    <ComboboxInput
        :name="standalone ? undefined : countryKey"
        :model-value="iso"
        :options="options"
        value-key="id"
        label-key="name"
        search-enabled
        :disabled="isDisabled"
        :size="size"
        class="mobile-country"
        toggle-class="fanum"
        @update:model-value="onCountry"
    >
      <template #selection="{ option }">
            <span class="d-inline-flex align-items-center gap-2 fanum">
                <img :src="flag(option.c)" v-if="showFlag" width="20" height="15" alt="" loading="lazy"/>
                <span v-if="showSelectedDial">+{{ option.c.dial }}</span>
            </span>
      </template>
      <template #option="{ option }">
            <span class="d-flex align-items-center gap-2 w-100 fanum">
                <img :src="flag(option.c)" v-if="showFlag" width="20" height="15" alt="" loading="lazy"/>
                <span class="flex-grow-1 text-truncate" :dir="isFa ? 'rtl' : 'ltr'">{{ label(option.c) }}</span>
                <span class="fg-secondary">+{{ option.c.dial }}</span>
            </span>
      </template>
    </ComboboxInput>
    <input
        v-bind="$attrs"
        :id="inputId"
        type="tel"
        inputmode="tel"
        autocomplete="tel-national"
        class="form-control fanum"
        :class="{ 'is-invalid': isInvalid }"
        :value="display"
        :placeholder="placeholder ?? t('mobile.placeholder')"
        :disabled="isDisabled"
        :readonly="readonly"
        :required="required"
        @input="onInput"
        @focus="emit('focus', $event)"
        @blur="emit('blur', $event)"
    />
  </div>
</template>
<style>
.input-group-mobile-input .mobile-country .combobox-toggle{
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
</style>