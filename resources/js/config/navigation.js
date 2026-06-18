import {
    AddressBookIcon,
    Book02Icon,
    BubbleChatIcon,
    CodesandboxIcon,
    LiftTruckIcon,
    CommandIcon,
    DatabaseAddIcon,
    File01Icon,
    Home03Icon,
    KitchenUtensilsIcon,
    MaterialAndTextureIcon,
    Notebook02Icon,
    ProductLoadingIcon,
    ShieldEnergyIcon,
    TagsIcon,
    TapeMeasureIcon,
    TaskDaily01Icon,
    UserAccountIcon,
    UserSquareIcon,
    WarehouseIcon,
    TestTubeIcon,
    AssignmentsIcon,
    PackageOpenIcon,
    PackageDimensions02Icon
} from "@hugeicons/core-free-icons";
import { route } from "ziggy-js";

export const navigationLinks = [
    {
        name : 'Chat',
        icon : BubbleChatIcon,
        href : route('notification'),
        permission : ""
    },
    {
        name : 'Accounts',
        icon : UserSquareIcon,
        href : route('account'),
        permission : "accounts"
    },
    {
        name : 'Dashboard',
        icon : Home03Icon,
        href : route('dashboard'),
        permission : ""
    },
    {
        name : 'Warehouse',
        icon : WarehouseIcon,
        href : route('warehouse'),
        permission : "warehouse.view"
    },
    {
        name : 'Dependencies',
        icon : TapeMeasureIcon,
        href : route('warehouse.dependencies'),
        permission : "warehouse.dependencies.view"
    },
    {
        name : 'Custom Fields',
        icon : DatabaseAddIcon,
        href : route('warehouse.fields'),
        permission : "warehouse.fields.view"
    },
    {
        name : 'Vender',
        icon : UserAccountIcon,
        href : route('warehouse.vender'),
        permission : "warehouse.venders.view"
    },
    {
        name : 'Material',
        icon : MaterialAndTextureIcon,
        href : route('warehouse.material'),
        permission : "warehouse.material.view"
    },
    {
        name : 'Material Release',
        icon : LiftTruckIcon,
        href : route('warehouse.material.request'),
        permission : "warehouse.material.request.view"
    },
    {
        name : 'Stock',
        icon : TaskDaily01Icon,
        href : route('warehouse.stock'),
        permission : "warehouse.stock.view"
    },
    {
        name : 'Arriving Stock',
        icon : TaskDaily01Icon,
        href : route('warehouse.stock.arriving'),
        permission : "warehouse.stock.arriving.view"
    },
    {
        name : 'Stock Batches',
        icon : TagsIcon,
        href : route('warehouse.batch'),
        permission : "warehouse.batches.view"
    },
    {
        name : 'Tests',
        icon : File01Icon,
        href : route('warehouse.test'),
        permission : "warehouse.test.view"
    },
    {
        name : 'Tools',
        icon : KitchenUtensilsIcon,
        href : route('production.tools'),
        permission : "production_tools"
    },
    {
        name : 'Recipe Book',
        icon : Book02Icon,
        href : route('production.recipe'),
        permission : "recipe_book"
    },
    {
        name : 'Operation Management',
        icon : CommandIcon,
        href : route('production.operation'),
        permission : "recipe_book"
    },
    {
        name : 'Order',
        icon : Notebook02Icon,
        href : route('production.order'),
        permission : "production_order"
    },
    {
        name : 'Order Assigned',
        icon : AddressBookIcon,
        href : route('production.assigned'),
        permission : "production_order"
    },
    {
        name : 'Production',
        icon : ProductLoadingIcon,
        href : route('production.index'),
        permission : "production"
    },
    {
        name : 'Production Testing',
        icon : TestTubeIcon,
        href : route('production.test'),
        permission : "production_testing"
    },
    {
        name : 'Produced Batches',
        icon : AssignmentsIcon,
        href : route('production.storage'),
        permission : "production_move_batches"
    },
    {
        name : 'Shipment Orders',
        icon : Notebook02Icon,
        href : route('packaging.order'),
        permission : "shipment_orders"
    },
    {
        name : 'Packaging',
        icon : PackageDimensions02Icon,
        href : route('packaging.pack'),
        permission : "packaging_pack"
    },
    {
        name : 'Packaging Allocation',
        icon : PackageOpenIcon,
        href : route('packaging.allocation'),
        permission : "packaging_pack"
    },
    
]