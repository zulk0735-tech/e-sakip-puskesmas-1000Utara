import { PenanggungJawab, Indikator, PuskesmasInfo } from '../types';
import { defaultPenanggungJawab, defaultIndikatorList, defaultPuskesmasInfo } from '../data/defaultData';

const STORAGE_KEYS = {
  PJ_LIST: 'esakip_pj_list_v1',
  INDIKATOR_LIST: 'esakip_indikator_list_v1',
  PUSKESMAS_INFO: 'esakip_puskesmas_info_v1',
};

export const loadPuskesmasInfo = (): PuskesmasInfo => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PUSKESMAS_INFO);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading puskesmas info:', err);
  }
  return defaultPuskesmasInfo;
};

export const savePuskesmasInfo = (info: PuskesmasInfo): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.PUSKESMAS_INFO, JSON.stringify(info));
  } catch (err) {
    console.error('Error saving puskesmas info:', err);
  }
};

export const loadPenanggungJawabList = (): PenanggungJawab[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PJ_LIST);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error('Error loading PJ list:', err);
  }
  return defaultPenanggungJawab;
};

export const savePenanggungJawabList = (list: PenanggungJawab[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.PJ_LIST, JSON.stringify(list));
  } catch (err) {
    console.error('Error saving PJ list:', err);
  }
};

export const loadIndikatorList = (): Indikator[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INDIKATOR_LIST);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error('Error loading Indikator list:', err);
  }
  return defaultIndikatorList;
};

export const saveIndikatorList = (list: Indikator[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.INDIKATOR_LIST, JSON.stringify(list));
  } catch (err) {
    console.error('Error saving Indikator list:', err);
  }
};

export const resetToDefaultData = (): { pjList: PenanggungJawab[]; indikatorList: Indikator[]; info: PuskesmasInfo } => {
  localStorage.removeItem(STORAGE_KEYS.PJ_LIST);
  localStorage.removeItem(STORAGE_KEYS.INDIKATOR_LIST);
  localStorage.removeItem(STORAGE_KEYS.PUSKESMAS_INFO);
  return {
    pjList: defaultPenanggungJawab,
    indikatorList: defaultIndikatorList,
    info: defaultPuskesmasInfo
  };
};
