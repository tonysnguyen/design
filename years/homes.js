// Each stay has its own dates. Repeat a folder for a return to the same address.
const homes = [
  {
  "folder": "90",
  "address": "90 Central Ave",
  "city": "Redwood City, CA 94061",
  "start": 2011,
  "end": 2015,
  "short": "Redwood 1",
  "beds": 3,
  "baths": 3,
  "sqft": 2200,
  "visit": "First stay",
  "type": "House",
  "roommates": [
    "Derek",
    "Vu"
  ],
  "landlord": {
    "name": "Diane",
    "phone": "(650) 766-5735"
  },
  "thumbnails":true,
  "photos":["01.webp","02.webp","03.webp","04.webp","05.webp","06.webp","07.webp","08.webp","09.webp","10.webp","11.webp","12.webp","13.webp","14.webp","15.webp","16.webp","17.webp","18.webp","19.webp","20.webp","21.webp","22.webp","23.webp","24.webp","25.webp","26.webp","27.webp","28.webp","29.webp","30.webp","31.webp","32.webp","33.webp","34.webp","35.webp","36.webp","37.webp","38.webp","39.webp","40.webp","41.webp","42.webp","43.webp","44.webp","45.webp","46.webp"],
  "preview":[1,2,3,5,9,10]
  },
  {
  "folder": "41",
  "address": "41 SE 5th Street",
  "city": "Miami, FL 33131",
  "short": "Miami",
  "beds": 1,
  "baths": 2,
  "sqft": 1056,
  "type": "Studio",
  "unit": "Apt 2411",
  "moveIn": "2013-11-01",
  "moveOut": "2015-11-01",
  "rentStart": 2050,
  "rentEnd": 2000,
  "landlord": {
    "name": "Juan Botero",
    "phone": "(305) 748-0815"
  },
  "thumbnails":true,
  "photos":["01.webp","02.webp","03.webp","04.webp","05.webp","06.webp","07.webp","08.webp","09.webp","10.webp","11.webp","12.webp","13.webp","14.webp"]
  },
  {
  "folder": "90",
  "address": "90 Central Ave",
  "city": "Redwood City, CA 94061",
  "start": 2015,
  "end": 2016,
  "short": "Redwood 2",
  "beds": 3,
  "baths": 3,
  "sqft": 2200,
  "visit": "Second stay",
  "type": "House",
  "roommates": [
    "Amy",
    "Shiyu",
    "Kimble"
  ],
  "landlord": {
    "name": "Diane",
    "phone": "(650) 766-5735"
  },
  "thumbnails":true,
  "photos":["01.webp","02.webp","03.webp","04.webp","05.webp","06.webp","07.webp","08.webp","09.webp","10.webp","11.webp","12.webp","13.webp","14.webp","15.webp","16.webp","17.webp","18.webp","19.webp","20.webp","21.webp","22.webp","23.webp","24.webp","25.webp","26.webp","27.webp","28.webp","29.webp","30.webp","31.webp","32.webp","33.webp","34.webp","35.webp","36.webp","37.webp","38.webp","39.webp","40.webp","41.webp","42.webp","43.webp","44.webp","45.webp","46.webp"],
  "preview":[1,2,3,5,9,10]
  },
  {
  "folder": "16901",
  "address": "16901 Hoskins Lane",
  "city": "Huntington Beach, CA 92649",
  "short": "Hoskins",
  "beds": 2,
  "baths": 2,
  "sqft": 1000,
  "unit": "Apt C",
  "type": "Apartment",
  "moveIn": "2016-08-01",
  "moveOut": "2019-06-30",
  "rentStart": 1895,
  "rentEnd": 1995,
  "landlord": {
    "name": "Esther Ke / Melissa Ke",
    "phone": "(714) 454-7434",
    "email": "clahbapartments@gmail.com"
  },
  "thumbnails":true,
  "photos":["01.webp","02.webp","03.webp","04.webp","05.webp","06.webp","07.webp","08.webp","09.webp","10.webp"]
  },
  {
  "folder": "3201",
  "address": "3201 Anne Circle",
  "city": "Huntington Beach, CA 92649",
  "short": "Anne Circle",
  "beds": 2,
  "baths": 2.5,
  "sqft": 1312,
  "type": "Condo",
  "moveIn": "2019-06-16",
  "moveOut": "2022-03-30",
  "rentStart": 2550,
  "rentEnd": 2550,
  "otherAmount": 3300,
  "landlord": {
    "name": "Bill Wong",
    "phone": "(562) 822-7664",
    "email": "Chinloc@msn.com"
  },
  "thumbnails":true,
  "photos":["01.webp","02.webp","03.webp","04.webp","05.webp","06.webp","07.webp","08.webp","09.webp","10.webp","11.webp","12.webp","13.webp","14.webp","15.webp","16.webp","17.webp","18.webp","19.webp","20.webp","21.webp","22.webp","23.webp","24.webp","25.webp","26.webp","27.webp","28.webp","29.webp","30.webp","31.webp","32.webp","33.webp","34.webp","35.webp","36.webp","37.webp","38.webp","39.webp","40.webp","41.webp","42.webp","43.webp","44.webp","45.webp","46.webp","47.webp","48.webp","49.webp","50.webp","51.webp"],
  "preview":[1,6,7,11,16,21]
  },
  {
  "folder": "124",
  "address": "124 196th Pl SW",
  "city": "Bothell, WA 98012",
  "short": "Bothell",
  "beds": 4,
  "baths": 2.5,
  "sqft": 1982,
  "type": "House",
  "moveIn": "2022-04-03",
  "current": true,
  "rentStart": 3100,
  "rentEnd": 3500,
  "landlord": {
    "name": "Victor Boctor",
    "phone": "(425) 477-9205",
    "email": "office@boctorrealty.com"
  },
  "thumbnails":true,
  "photos":["01.webp","02.webp","03.webp","04.webp","05.webp","06.webp","07.webp","08.webp","09.webp","10.webp"]
  }
];
