import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { faAnglesDown } from '@fortawesome/free-solid-svg-icons/faAnglesDown';
import { faAnglesUp } from '@fortawesome/free-solid-svg-icons/faAnglesUp';
import { faArrowTrendDown } from '@fortawesome/free-solid-svg-icons/faArrowTrendDown';
import { faBasketShopping } from '@fortawesome/free-solid-svg-icons/faBasketShopping';
import { faBorderAll } from '@fortawesome/free-solid-svg-icons/faBorderAll';
import { faBoxesPacking } from '@fortawesome/free-solid-svg-icons/faBoxesPacking';
import { faBoxesStacked } from '@fortawesome/free-solid-svg-icons/faBoxesStacked';
import { faCalculator } from '@fortawesome/free-solid-svg-icons/faCalculator';
import { faCartShopping } from '@fortawesome/free-solid-svg-icons/faCartShopping';
import { faChartColumn } from '@fortawesome/free-solid-svg-icons/faChartColumn';
import { faCircleMinus } from '@fortawesome/free-solid-svg-icons/faCircleMinus';
import { faCirclePlus } from '@fortawesome/free-solid-svg-icons/faCirclePlus';
import { faCodeFork } from '@fortawesome/free-solid-svg-icons/faCodeFork';
import { faCookieBite } from '@fortawesome/free-solid-svg-icons/faCookieBite';
import { faCubes } from '@fortawesome/free-solid-svg-icons/faCubes';
import { faDivide } from '@fortawesome/free-solid-svg-icons/faDivide';
import { faHashtag } from '@fortawesome/free-solid-svg-icons/faHashtag';
import { faLayerGroup } from '@fortawesome/free-solid-svg-icons/faLayerGroup';
import { faMinus } from '@fortawesome/free-solid-svg-icons/faMinus';
import { faMoneyBillWave } from '@fortawesome/free-solid-svg-icons/faMoneyBillWave';
import { faMountain } from '@fortawesome/free-solid-svg-icons/faMountain';
import { faPeopleCarryBox } from '@fortawesome/free-solid-svg-icons/faPeopleCarryBox';
import { faPiggyBank } from '@fortawesome/free-solid-svg-icons/faPiggyBank';
import { faPizzaSlice } from '@fortawesome/free-solid-svg-icons/faPizzaSlice';
import { faPlus } from '@fortawesome/free-solid-svg-icons/faPlus';
import { faReceipt } from '@fortawesome/free-solid-svg-icons/faReceipt';
import { faRocket } from '@fortawesome/free-solid-svg-icons/faRocket';
import { faShareNodes } from '@fortawesome/free-solid-svg-icons/faShareNodes';
import { faSitemap } from '@fortawesome/free-solid-svg-icons/faSitemap';
import { faSquareMinus } from '@fortawesome/free-solid-svg-icons/faSquareMinus';
import { faSquarePlus } from '@fortawesome/free-solid-svg-icons/faSquarePlus';
import { faStore } from '@fortawesome/free-solid-svg-icons/faStore';
import { faTableCells } from '@fortawesome/free-solid-svg-icons/faTableCells';
import { faTruck } from '@fortawesome/free-solid-svg-icons/faTruck';
import { faUsers } from '@fortawesome/free-solid-svg-icons/faUsers';
import { faWarehouse } from '@fortawesome/free-solid-svg-icons/faWarehouse';

// Ikon topik skill mapel ini (D-020 e, peta di D-020 i). Nama = kunci `Skill.icon` di JSON konten.
export default {
  'angles-down': faAnglesDown,
  'angles-up': faAnglesUp,
  'arrow-trend-down': faArrowTrendDown,
  'basket-shopping': faBasketShopping,
  'border-all': faBorderAll,
  'boxes-packing': faBoxesPacking,
  'boxes-stacked': faBoxesStacked,
  calculator: faCalculator,
  'cart-shopping': faCartShopping,
  'chart-column': faChartColumn,
  'circle-minus': faCircleMinus,
  'circle-plus': faCirclePlus,
  'code-fork': faCodeFork,
  'cookie-bite': faCookieBite,
  cubes: faCubes,
  divide: faDivide,
  hashtag: faHashtag,
  'layer-group': faLayerGroup,
  minus: faMinus,
  'money-bill-wave': faMoneyBillWave,
  mountain: faMountain,
  'people-carry-box': faPeopleCarryBox,
  'piggy-bank': faPiggyBank,
  'pizza-slice': faPizzaSlice,
  plus: faPlus,
  receipt: faReceipt,
  rocket: faRocket,
  'share-nodes': faShareNodes,
  sitemap: faSitemap,
  'square-minus': faSquareMinus,
  'square-plus': faSquarePlus,
  store: faStore,
  'table-cells': faTableCells,
  truck: faTruck,
  users: faUsers,
  warehouse: faWarehouse,
} satisfies Record<string, IconDefinition>;
