# 마지막 해, 첫 해

2026년 마지막 해넘이에서 2027년 첫 해돋이까지, 3D 바다에서 둘러보는 정적 사이트입니다. 빌드 없이 `index.html`을 그대로 올리면 됩니다.

3D 렌더링에 [three.js](https://threejs.org) r128(MIT)을 사용합니다.

별과 별자리 자료는 [d3-celestial](https://github.com/ofrohn/d3-celestial)(BSD-3-Clause)에서 가려 뽑아 `sky.js`에 담았습니다.

`places/`의 지형은 다음 자료를 가공해 만들었습니다.

- 표고: Copernicus DEM GLO-30. © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
- 해안선, 건물, 길: © OpenStreetMap contributors(ODbL), Overture Maps Foundation
- 땅 색: Contains modified Copernicus Sentinel data 2025–2026

`places/`의 해안선과 건물 자료는 ODbL을 따릅니다. 조형물 모형은 `landmarks.js`에 있습니다.
