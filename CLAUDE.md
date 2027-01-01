# Kestrel Basin Water District demonstration site

This project follows the `gov-site` skill baseline. Kestrel Basin, Adelmar County,
and the surrounding communities are fictional. Keep the permanent demonstration banner
and `noindex, nofollow` metadata on every route. Build for WCAG 2.1 AA and Section 508,
use semantic landmarks, and retain the static-export configuration.

The experience should feel like an information-rich California special-district website,
with prominent meeting, transparency, conservation, and customer-service paths. The
bill estimator is educational only and must never be framed as an official bill.

## The water path

`public/photos/water` holds photos of each stop (0 reservoir, 1 treatment, 2 tank, 3 the main, 4 your tap, and `wide` for the home page opening), with `-p` versions for upright screens and a gray depth map for each (`.d.avif`, bright is near). `components/photo-scene.tsx` and `lib/photo-gl.ts` move the camera through them with WebGL; the plain picture stays if WebGL is missing. The home page walks the stops on scroll (`WaterPath`); pages about water show one (`<Breadcrumbs water={0..1}>`). Task pages for records, jobs and meetings stay plain on purpose. The reservoir and plant were made with an image generator and the tank, pipe and tap are Pexels photos. None of it shows a real district.
