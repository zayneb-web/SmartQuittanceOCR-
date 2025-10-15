const dahsboardEmail = [
    {
        id: "Year",
        Year: [
            {
                name: "Generated Quittances",
                data: [124, 155, 141, 167, 122, 143, 136, 152, 124, 118, 136, 148],
            },
            {
                name: "Pending Quittances",
                data: [23, 33, 30, 28, 23, 37, 28, 32, 20, 26, 34, 32],
            },
            {
                name: "Completed Quittances",
                data: [101, 122, 111, 139, 99, 106, 108, 120, 104, 92, 102, 116],
            },
        ]
    },
    {
        id: "Month",
        Month: [
            {
                name: "Generated Quittances",
                type: 'bar',
                data: [134, 155, 121, 177, 132, 163, 186, 142, 134, 118, 116, 141],
            },
            {
                name: "Pending Quittances",
                type: 'bar',
                data: [20, 43, 30, 40, 32, 31, 21, 22, 20, 26, 24, 23],
            },
            {
                name: "Completed Quittances",
                type: 'bar',
                data: [114, 112, 91, 137, 100, 132, 165, 120, 114, 92, 92, 118],
            },
        ]
    },
    {
        id: "Week",
        Week: [
            {
                name: "Generated Quittances",
                type: 'bar',
                data: [114, 152, 111, 157, 122, 133, 131, 122, 164, 114, 132, 168],
            },
            {
                name: "Pending Quittances",
                type: 'bar',
                data: [13, 23, 20, 18, 13, 27, 18, 22, 10, 16, 24, 22],
            },
            {
                name: "Completed Quittances",
                type: 'bar',
                data: [101, 129, 91, 139, 109, 106, 113, 100, 154, 98, 108, 146],
            },
        ]
    }
];

const latestTransaction = [
    {
        orderId: "PAY-2024-001",
        billingName: "TechCorp Solutions",
        orderDate: "28 Jul, 2024",
        total: "$2,450",
        paymentStatus: "Paid",
        methodIcon: "fab fa-cc-visa",
        paymentMethod: "Visa",
        licenseType: "Professional License",
        duration: "Annual",
    },
    {
        orderId: "PAY-2024-002",
        billingName: "Global Enterprises Ltd",
        orderDate: "27 Jul, 2024",
        total: "$5,200",
        paymentStatus: "Paid",
        methodIcon: "fab fa-cc-mastercard",
        paymentMethod: "Mastercard",
        licenseType: "Enterprise License",
        duration: "Annual",
    },
    {
        orderId: "PAY-2024-003",
        billingName: "Startup Innovations",
        orderDate: "27 Jul, 2024",
        total: "$850",
        paymentStatus: "Pending",
        methodIcon: "fab fa-cc-paypal",
        paymentMethod: "PayPal",
        licenseType: "Basic License",
        duration: "Annual",
    },
    {
        orderId: "PAY-2024-004",
        billingName: "Digital Solutions Inc",
        orderDate: "26 Jul, 2024",
        total: "$1,800",
        paymentStatus: "Paid",
        methodIcon: "fab fa-cc-visa",
        paymentMethod: "Visa",
        licenseType: "Professional License",
        duration: "Annual",
    },
    {
        orderId: "PAY-2024-005",
        billingName: "Cloud Systems Co",
        orderDate: "26 Jul, 2024",
        total: "$3,600",
        paymentStatus: "Failed",
        methodIcon: "fab fa-cc-mastercard",
        paymentMethod: "Mastercard",
        licenseType: "Enterprise License",
        duration: "Annual",
    },
    {
        orderId: "PAY-2024-006",
        billingName: "Innovation Labs",
        orderDate: "25 Jul, 2024",
        total: "$1,200",
        paymentStatus: "Paid",
        methodIcon: "fab fa-cc-paypal",
        paymentMethod: "PayPal",
        licenseType: "Professional License",
        duration: "Annual",
    },
];

const activityData = [
    {
        id: 1,
        active: false,
        date: "22 Nov",
        activity: "Responded to need “Volunteer Activities”"
    },
    {
        id: 2,
        active: false,
        date: "17 Nov",
        activity: "Everyone realizes why a new common language would be desirable... Read More"
    },
    {
        id: 3,
        active: true,
        date: "15 Nov",
        activity: "Joined the group “Boardsmanship Forum”"
    },
    {
        id: 4,
        active: false,
        date: "22 Nov",
        activity: "Responded to need “In-Kind Opportunity”"
    }
]

const TopCitiesSelling = [
    {
        id: 1,
        location: "San Francisco",
        value: "1,456",
        progress: {
            value: "94",
            color: "primary"
        }
    },
    {
        id: 2,
        location: "Los Angeles",
        value: "1,123",
        progress: {
            value: "82",
            color: "success"
        }
    },
    {
        id: 3,
        location: "San Diego",
        value: "1,026",
        progress: {
            value: "70",
            color: "warning"
        }
    }
]


export { dahsboardEmail, activityData, latestTransaction, TopCitiesSelling };