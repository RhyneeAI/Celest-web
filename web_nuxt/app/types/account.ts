interface PartnerLook {
  icon: string | null;
  art: string | null;
  skill: { name: string; description: string } | null;
}

export interface Partner {
  id: number;
  name: string;
  level: number;
  frag: number;
  step: number;
  over: number;
  /** The look in use, if the partner has an uncapped one. */
  isUncapped: boolean;
  normal: PartnerLook;
  uncapped: PartnerLook | null;
}

export interface Account {
  partnerId: number;
  level: number;
  /** All EXP earned so far. */
  exp: number;
  /** EXP inside the current level. */
  levelExp: number;
  levelExpNeeded: number;
  partners: Partner[];
}
