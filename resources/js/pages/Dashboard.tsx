import { Head, Link } from "@inertiajs/react";

type DashboardProps = {
	role: string;
};

const roleDetails: Record<string, { title: string; description: string; primaryHref: string; primaryLabel: string }> = {
	seller: {
		title: "Seller / Admin Dashboard",
		description: "Manage brands, categories, products, and POS from one control panel.",
		primaryHref: "/admin/dashboard",
		primaryLabel: "Open Seller/Admin Dashboard",
	},
	buyer: {
		title: "Buyer Dashboard",
		description: "Review orders, carts, and saved browsing activity from your buyer space.",
		primaryHref: "/",
		primaryLabel: "Back to Landing",
	},
};

export default function Dashboard({ role }: DashboardProps) {
	const details = role === "admin" ? roleDetails.seller : roleDetails[role] ?? roleDetails.buyer;

	return (
		<div className="dashboard-shell">
			<Head title={details.title} />

			<main className="dashboard-card">
				<p className="dashboard-kicker">Phonic STORE</p>
				<h1>{details.title}</h1>
				<p className="dashboard-copy">{details.description}</p>

				<div className="dashboard-actions">
					<Link href={details.primaryHref} className="btn btn-primary">
						{details.primaryLabel}
					</Link>
					<Link href="/buyer/dashboard" className="btn btn-ghost">
						Buyer Dashboard
					</Link>
					<Link href="/logout" method="post" as="button" className="btn btn-ghost">
						Logout
					</Link>
				</div>
			</main>
		</div>
	);
}
