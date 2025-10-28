export enum Sender {
  User = 'User',
  CaptainScopeZ = 'Captain ScopeZ',
  LilDorito = 'Lil Dorito',
  SnaxLord420 = 'SnaxLord420',
  MtnDewMaster = 'MtnDewMaster',
  DJ_Hyper = 'DJ Hyper',
  System = 'System',
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
}
