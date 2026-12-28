import Activity from 'lucide-react-native/icons/activity';
import Baby from 'lucide-react-native/icons/baby';
import Bone from 'lucide-react-native/icons/bone';
import Brain from 'lucide-react-native/icons/brain';
import Dna from 'lucide-react-native/icons/dna';
import Droplets from 'lucide-react-native/icons/droplets';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Ear from 'lucide-react-native/icons/ear';
import Eye from 'lucide-react-native/icons/eye';
import Flower from 'lucide-react-native/icons/flower-2';
import Hand from 'lucide-react-native/icons/hand';
import HandHeart from 'lucide-react-native/icons/hand-heart';
import HeartPulse from 'lucide-react-native/icons/heart-pulse';
import Pill from 'lucide-react-native/icons/pill';
import Ribbon from 'lucide-react-native/icons/ribbon';
import Scale from 'lucide-react-native/icons/scale';
import Smile from 'lucide-react-native/icons/smile';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Stethoscope from 'lucide-react-native/icons/stethoscope';
import Wind from 'lucide-react-native/icons/wind';

/** `plain` is what a patient would say; `label` is the medical name; `also` feeds the search box. */
export const specialties = [
  { id: 'cardiology', plain: 'Heart', label: 'Cardiology', also: 'cardiac bypass valve chest', icon: HeartPulse },
  { id: 'oncology', plain: 'Cancer', label: 'Oncology', also: 'breast prostate tumour tumor chemotherapy radiotherapy', icon: Ribbon },
  { id: 'obgyn', plain: 'Women and pregnancy', label: 'OB-GYN', also: 'obgn gynaecology gynecology obstetrics fibroids maternity', icon: Flower },
  { id: 'pediatrics', plain: 'Children', label: 'Paediatrics', also: 'pediatrics child baby kids', icon: Baby },
  { id: 'dental', plain: 'Teeth', label: 'Dental', also: 'dentist implants tooth', icon: Smile },
  { id: 'orthopedics', plain: 'Bones and joints', label: 'Orthopaedics', also: 'orthopedics orthopaedics back knee hip replacement spine fracture', icon: Bone },
  { id: 'fertility', plain: 'Fertility', label: 'IVF and fertility', also: 'infertility ivf conceive', icon: Dna },
  { id: 'neurology', plain: 'Brain and nerves', label: 'Neurology and neurosurgery', also: 'stroke epilepsy spine', icon: Brain },
  { id: 'transplant', plain: 'Organ transplant', label: 'Transplant', also: 'kidney liver bone marrow', icon: HandHeart },
  { id: 'urology', plain: 'Kidney and bladder', label: 'Urology and nephrology', also: 'prostate dialysis stones', icon: Droplets },
  { id: 'ophthalmology', plain: 'Eyes', label: 'Ophthalmology', also: 'cataract glaucoma vision lasik', icon: Eye },
  { id: 'ent', plain: 'Ear, nose and throat', label: 'ENT', also: 'hearing sinus tonsils cochlear', icon: Ear },
  { id: 'gastroenterology', plain: 'Stomach and liver', label: 'Gastroenterology', also: 'ulcer bowel digestive hepatitis', icon: Activity },
  { id: 'cosmetic', plain: 'Cosmetic surgery', label: 'Plastic and cosmetic', also: 'hair transplant burns reconstruction', icon: Sparkles },
  { id: 'bariatric', plain: 'Weight loss', label: 'Bariatric surgery', also: 'obesity gastric sleeve', icon: Scale },
  { id: 'general-surgery', plain: 'General surgery', label: 'General surgery', also: 'hernia gallbladder appendix', icon: Stethoscope },
  { id: 'dermatology', plain: 'Skin', label: 'Dermatology', also: 'eczema acne keloid', icon: Hand },
  { id: 'endocrinology', plain: 'Diabetes and hormones', label: 'Endocrinology', also: 'thyroid sugar', icon: Pill },
  { id: 'pulmonology', plain: 'Lungs', label: 'Pulmonology', also: 'asthma breathing chest', icon: Wind },
  { id: 'rehabilitation', plain: 'Recovery and rehab', label: 'Rehabilitation', also: 'physiotherapy stroke injury', icon: Dumbbell },
];

export const specialtyById = (id: string | null) => specialties.find((s) => s.id === id) ?? null;
