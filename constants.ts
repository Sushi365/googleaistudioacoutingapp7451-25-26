
import { Team } from './types';

export const INITIAL_TEAMS: Team[] = [
  // Existing Teams
  { number: '7451', name: 'Avenger Robotics', location: 'Cumming, GA' },
  { number: '832', name: 'OSCAR', location: 'Roswell, GA' },
  { number: '1002', name: 'CircuitRunners Robotics', location: 'Marietta, GA' },
  { number: '1746', name: 'Team OTTO', location: 'Cumming, GA' },
  { number: '2974', name: 'Walton Robotics', location: 'Marietta, GA' },
  { number: '3329', name: 'Wildbots', location: 'Atlanta, GA' },
  { number: '4026', name: 'Decatur Robotics', location: 'Decatur, GA' },
  { number: '4112', name: 'EagleBots', location: 'Cumming, GA' },
  { number: '4730', name: 'Terminators', location: 'Atlanta, GA' },
  { number: '5219', name: 'TeknoSquad', location: 'Atlanta, GA' },
  
  // New Teams from Dalton List (excluding repeat 7451)
  { number: '5608', name: 'Lassiter Robotics', location: 'Marietta, GA' },
  { number: '5900', name: 'The Fighting Mongooses', location: 'Dalton, GA' },
  { number: '6023', name: 'DISCBOTS', location: 'Atlanta, GA' },
  { number: '6712', name: 'Mountaineers', location: 'Chatsworth, GA' },
  { number: '6772', name: 'The Marist Manta Rays', location: 'Atlanta, GA' },
  { number: '6829', name: 'Ignite Robotics', location: 'Suwanee, GA' },
  { number: '6887', name: 'Dalton Catabots', location: 'Dalton, GA' },
  { number: '6905', name: 'Raiders of the ARC- TEAR-A-BYTE', location: 'Alpharetta, GA' },
  { number: '6919', name: 'The Commodores', location: 'Albany, GA' },
  { number: '7514', name: 'EVE Robotics', location: 'Atlanta, GA' },
  { number: '7676', name: 'THS RoboDogs', location: 'Thomson, GA' },
  { number: '8736', name: 'The Mechanisms', location: 'Marietta, GA' },
  { number: '8761', name: 'AHS TigerByte8761', location: 'Adairsville, GA' },
  { number: '8849', name: 'Storm Robotics', location: 'Alpharetta, GA' },
  { number: '8866', name: 'Innovation Robotics', location: 'Alpharetta, GA' },
  { number: '9057', name: 'G.I.R.L.', location: 'Atlanta, GA' },
  { number: '9477', name: 'Lambda', location: 'Suwanee, GA' },
  { number: '9480', name: 'The Gear Bears', location: 'Flowery Branch, GA' },
  { number: '9770', name: 'Victory Church of Christ Robo Knights', location: 'Atlanta, GA' },
  { number: '10338', name: 'CircuitMakers', location: 'Cairo, GA' },
  { number: '10376', name: 'Plutonium Panthers', location: 'Augusta, GA' },
  { number: '11214', name: '[CY]BEARCATS robotics', location: 'Bainbridge, GA' },
];

export const DRIVE_TYPES = [
  'Swerve',
  'Other'
];

export const CLIMB_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'park', label: 'Parked' },
  { value: 'level1', label: 'Level 1' },
  { value: 'level2', label: 'Level 2' },
  { value: 'level3', label: 'Level 3' },
  { value: 'autonclimb', label: 'Auton Climb' },
  { value: 'failed', label: 'Failed Attempt' },
];
