import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useUser, useClerk } from "@clerk/react";
import { useLanguage } from "@/lib/i18n";
import { api, AdminCourse, CourseSession } from "@/lib/api";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft, ArrowRight, X, Clock, BarChart2, BookOpen,
  CheckCircle, ChevronRight, Star, Sparkles, CalendarCheck,
  GraduationCap, Layers, ShieldCheck, Filter, Calendar,
  MapPin, Users, Wifi, Building2, Globe, ChevronLeft,
  CheckCircle2, AlertCircle, Loader2, Phone, Mail, User,
  Briefcase, FileText, Pencil, UserCheck, CreditCard,
  Lock, Play, Download, ExternalLink, Video, FileDown, ChevronDown,
  ClipboardList, Video as VideoIcon, Link2,
} from "lucide-react";
import type { ContentItem, QuizQuestion } from "@/lib/api";

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

type Level = "Beginner" | "Intermediate" | "Advanced";
type FrameworkKey = "nca" | "sdaia" | "iso" | "sama";

const FRAMEWORKS: { key: FrameworkKey; nameEn: string; nameAr: string; descEn: string; descAr: string; colorClass: string; badgeBg: string }[] = [
  { key: "nca",   nameEn: "NCA",   nameAr: "الهيئة الوطنية",  descEn: "National Cybersecurity Authority",      descAr: "الهيئة الوطنية للأمن السيبراني",    colorClass: "bg-blue-600",   badgeBg: "bg-blue-50 text-blue-700 border-blue-200" },
  { key: "sdaia", nameEn: "SDAIA", nameAr: "سدايا",            descEn: "Data & AI Authority",                  descAr: "هيئة البيانات والذكاء الاصطناعي",   colorClass: "bg-violet-600", badgeBg: "bg-violet-50 text-violet-700 border-violet-200" },
  { key: "iso",   nameEn: "ISO",   nameAr: "ISO",              descEn: "International Standards",              descAr: "المعايير الدولية",                   colorClass: "bg-indigo-600", badgeBg: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { key: "sama",  nameEn: "SAMA",  nameAr: "ساما",             descEn: "Saudi Central Bank",                   descAr: "مؤسسة النقد العربي السعودي",         colorClass: "bg-emerald-600",badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
];

export default function FrameworkAwarenessPage() {
  return null;
}