"use client";

import { useTranslation } from "@/lib/i18n/i18n-context";

/**
 * The handful of words a worker acts on, in English, Hindi and Marathi.
 * Anything else goes through t() so it can be added to the shared dictionary later.
 */
const EN = {
  goOnline: "Go online",
  goOffline: "Go offline",
  online: "You're online",
  offline: "You're offline",
  busy: "You're busy",
  startTravel: "Start travel",
  arrive: "I've arrived",
  startWork: "Start work",
  complete: "Complete job",
  accept: "Accept job",
  decline: "Decline",
  call: "Call",
  chat: "Chat",
  directions: "Directions",
  today: "Today",
  thisWeek: "This week",
  addExpense: "Add expense",
} as const;

export type Word = keyof typeof EN;

const LOCAL: Partial<Record<string, Record<Word, string>>> = {
  hi: {
    goOnline: "ऑनलाइन हों",
    goOffline: "ऑफ़लाइन हों",
    online: "आप ऑनलाइन हैं",
    offline: "आप ऑफ़लाइन हैं",
    busy: "आप व्यस्त हैं",
    startTravel: "निकल पड़ें",
    arrive: "मैं पहुँच गया",
    startWork: "काम शुरू करें",
    complete: "काम पूरा हुआ",
    accept: "काम लें",
    decline: "मना करें",
    call: "कॉल करें",
    chat: "संदेश",
    directions: "रास्ता",
    today: "आज",
    thisWeek: "इस हफ़्ते",
    addExpense: "खर्च जोड़ें",
  },
  mr: {
    goOnline: "ऑनलाइन व्हा",
    goOffline: "ऑफलाइन व्हा",
    online: "तुम्ही ऑनलाइन आहात",
    offline: "तुम्ही ऑफलाइन आहात",
    busy: "तुम्ही व्यस्त आहात",
    startTravel: "निघा",
    arrive: "मी पोहोचलो",
    startWork: "काम सुरू करा",
    complete: "काम पूर्ण झाले",
    accept: "काम घ्या",
    decline: "नको",
    call: "कॉल करा",
    chat: "संदेश",
    directions: "रस्ता",
    today: "आज",
    thisWeek: "या आठवड्यात",
    addExpense: "खर्च जोडा",
  },
};

export function useWords() {
  const { locale, t } = useTranslation();
  return (word: Word): string => LOCAL[locale]?.[word] ?? t(`worker.${word}`, EN[word]);
}
