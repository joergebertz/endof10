# https://endof10.org/

[![Build Status](https://binary-factory.kde.org/buildStatus/icon?job=Website_endof10-org)](https://binary-factory.kde.org/job/Website_endof10-org/)

As a (Hu)Go website, it requires both Hugo and Go to work.

### Development

You can start it with `hugo server` and then open your browser at `http://localhost:1313`.

### I18n

See [hugoi18n](https://invent.kde.org/websites/hugo-i18n)

## Data

Note:

* Generally, individuals offering Linux support are *not* listed on the website.
* One-person registered businesses are included; however, support should not be provided out of a person's home.

For individuals that want to be listed on the website, we recommend:

* Join an organization and have the organization listed (Repair Cafe, Linux User Group, etc.).
* Organize an install event with an established organization (library, community center, etc.) and have the event listed.

### Places

The places are stored in `data/places.json` and an entry in that array looks like the following:

```json
{
  "name": "Example Repair Cafe",
  "description": "Further example details",
  "url": "https://example.com/",
  "streetAddress": "Musterstraße 123",
  "postalCode": "12345",
  "addressLocality": "Musterstadt",
  "addressRegion": "Musterland",
  "addressCountry": "DE",
  "latitude": 12.345678,
  "longitude": 12.345678,
  "email": "example@example.com",
  "telephone": "+491631737743",
  "openingHours": "Mo,Tu,We,Th 09:00-12:00",
  "estimatedCost": "Free"
}
```

Use alphabetical ordering when adding a place: `addressCountry` < `addressRegion` < `addressLocality` < `name`.

Allowed are the field from the
[Schema.org PostalAddress](https://schema.org/PostalAddress):

- `streetAddress`: The street address.
- `postalCode`: The postal code.
- `addressLocality`: The locality in which the street address is, and which is
  in the region.
- `addressRegion`: The region in which the locality is, and which is in the
  country.
- `addressCountry`: The country in 2-letter ISO 3166-1 alpha-2 format.

And the following fields from the
[Schema.org Organization](https://schema.org/Organization):

- `name`: The name of the organization.
- `description`: An optional description of the place/organization.
- `url`: The URL of the place/organization.
- `latitude`: The latitude of the place.
- `longitude`: The longitude of the place.
- `email`: The email to contact to communicate with the people doing the linux
  installation on the place.
- `telephone`: The telephone number to contact the people doing the linux
  installation on the place.

As well as the

- [`openingHours` property](https://schema.org/openingHours): The opening hours
  where people can come to get help with installing linux. This has to be in
  the format specified there.
- [`estimatedCost` property](https://schema.org/estimatedCost) The estimated
  costs for installing GNU/Linux as free text. This can be "Free", "Donation",
  "Pay as much as you want", "10€", "10-20€", "20€+" or whatever describes the
  costs best.

### Events

The places are stored in `data/events.json` and an entry in that array looks like the following:

```json
{
  "name": "Example Event in Germany, 10am to 1pm CEST (UTC+2)",
  "startDate": "2025-05-01T10:00:00+02:00",
  "endDate": "2025-05-01T13:00:00+02:00",
  "description": "We install Linux together.",
  "inLanguage": "de",
  "url": "https://example.com/",
  "streetAddress": "Musterstraße 123",
  "postalCode": "12345",
  "addressLocality": "Musterstadt",
  "addressRegion": "Musterland",
  "addressCountry": "DE",
  "latitude": 12.345678,
  "longitude": 12.345678,
  "email": "example@example.com",
  "telephone": "+491631737743",
  "estimatedCost": "Free",
  "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode"
}
```

Use date plus alphabetical ordering when adding an event: `date` < `addressCountry` < `addressRegion` < `addressLocality` < `name`.

Allowed are the field from the
[Schema.org PostalAddress](https://schema.org/PostalAddress) for the location
of the event if it is not an online only event:

- `streetAddress`: The street address.
- `postalCode`: The postal code.
- `addressLocality`: The locality in which the street address is, and which is
  in the region.
- `addressRegion`: The region in which the locality is, and which is in the
  country.
- `addressCountry`: The country in 2-letter ISO 3166-1 alpha-2 format.

And the following fields from the
[Schema.org Event](https://schema.org/Event):

- `name`: The name of the event.
- `description`: The name of the event.
- `url`: The URL of the event.
- `startDate`: The start date and local time of the event with
  [UTC offset](https://en.wikipedia.org/wiki/UTC_offset) as ISO 8601 string
  (see example above).
- `endDate`: The end date and local time of the event with
  [UTC offset](https://en.wikipedia.org/wiki/UTC_offset) as ISO 8601 string
  (see example above).
- `inLanguage`: The language of the event in 2-letter ISO 639-1 format.
- `eventAttendanceMode`: The attendance mode of the event. Can be
  `https://schema.org/OfflineEventAttendanceMode` or
  `https://schema.org/OnlineEventAttendanceMode` or
  `https://schema.org/MixedEventAttendanceMode`.

As well as the

- [`email` property](https://schema.org/email): The email to cantact to
  communicate with the people organizing the event.
- [`telephone` property](https://schema.org/telephone): The telephone number to
  contact the people organizing the event.
- [`latitude` property](https://schema.org/latitude): The latitude of where the
  event is happening. Needed to link to OpenStreetMap.
- [`longitude` property](https://schema.org/longitude): The longitude of where
  the event is happening. Needed to link to OpenStreetMap.
- [`estimatedCost` property](https://schema.org/estimatedCost) The estimated
  costs for installing GNU/Linux as free text. This can be "Free", "Donation",
  "Pay as much as you want", "10€", "10-20€", "20€+" or whatever describes the
  costs best.
