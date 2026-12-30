import { useEffect, useState } from "react";

const usePersistedTab = (key: string, defaultValue: string) => {
  const [value, setValue] = useState<string>(() => {
    if (typeof window === "undefined") return defaultValue;
    return localStorage.getItem(key) ?? defaultValue;
  });
  useEffect(() => {
    try { localStorage.setItem(key, value); } catch {}
  }, [key, value]);
  return [value, setValue] as const;
};
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, LogOut, DollarSign, ShoppingCart, Bell } from "lucide-react";
import { Link } from "@/lib/router-compat";
import logo from "@/assets/vcw-logo-nav.webp";
import SurveyAdmin from "@/components/admin/SurveyAdmin";
import FeedbackAdmin from "@/components/admin/FeedbackAdmin";
import FeedbackDeAdmin from "@/components/admin/FeedbackDeAdmin";
import NewsletterAdmin from "@/components/admin/NewsletterAdmin";
import ContactAdmin from "@/components/admin/ContactAdmin";
import RaiffeisenSurveyAdmin from "@/components/admin/RaiffeisenSurveyAdmin";
import RaiffeisenFeedbackAdmin from "@/components/admin/RaiffeisenFeedbackAdmin";
import RaiffeisenDashboard from "@/components/admin/RaiffeisenDashboard";
import ZugerbergSurveyAdmin from "@/components/admin/ZugerbergSurveyAdmin";
import ZugerbergFeedbackAdmin from "@/components/admin/ZugerbergFeedbackAdmin";
import MasterclassJune30SurveyAdmin from "@/components/admin/MasterclassJune30SurveyAdmin";
import MasterclassAug28SurveyAdmin from "@/components/admin/MasterclassAug28SurveyAdmin";
import MasterclassSep15SurveyAdmin from "@/components/admin/MasterclassSep15SurveyAdmin";
import MasterclassNov11SurveyAdmin from "@/components/admin/MasterclassNov11SurveyAdmin";
import HsgWomenSurveyAdmin from "@/components/admin/HsgWomenSurveyAdmin";
import HsgWomenFeedbackAdmin from "@/components/admin/HsgWomenFeedbackAdmin";
import MasterclassEveningFeedbackAdmin from "@/components/admin/MasterclassEveningFeedbackAdmin";

import type { Session } from "@supabase/supabase-js";

interface Order {
  id: string;
  stripe_session_id: string;
  customer_email: string;
  customer_name: string | null;
  contact_name: string | null;
  amount_total: number;
  currency: string;
  status: string;
  tier: string | null;
  free_vcf_ticket: string;
  created_at: string;
  edition: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
}

type AuthState = "loading" | "unauthenticated" | "checking" | "authorized" | "denied";

const Admin = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [authState, setAuthState] = useState<AuthState>("loading");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [mainTab, setMainTab] = usePersistedTab("admin.mainTab", "orders");
  const [surveyTab, setSurveyTab] = usePersistedTab("admin.surveyTab", "prep");
  const [ordersBatchTab, setOrdersBatchTab] = usePersistedTab("admin.ordersBatchTab", "workshop5");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        setAuthState("unauthenticated");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        setAuthState("unauthenticated");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user?.email) return;

    setAuthState("checking");

    const checkAccess = async () => {
      const { data } = await supabase
        .from("admin_allowed_emails")
        .select("id")
        .eq("email", session.user.email!)
        .maybeSingle();

      if (data) {
        setAuthState("authorized");
        fetchOrders();
      } else {
        setAuthState("denied");
      }
    };

    checkAccess();
  }, [session]);

  const fetchOrders = async () => {
    setOrdersLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching orders:", error);
    }
    if (data) {
      setOrders(data as Order[]);
    }
    setOrdersLoading(false);
  };

  const handleSignIn = async () => {
    await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/admin",
    });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setAuthState("unauthenticated");
    setOrders([]);
  };

  const BATCH1_END = new Date("2026-04-16T00:00:00Z").getTime();
  const BATCH2_END = new Date("2026-06-30T23:59:59Z").getTime();
  const BATCH3_END = new Date("2026-09-15T23:59:59Z").getTime();
  const editionOf = (o: Order) => {
    if (o.edition) return o.edition;
    const t = new Date(o.created_at).getTime();
    if (t < BATCH1_END) return "2026-04-16";
    if (t < BATCH2_END) return "2026-06-30";
    if (t < BATCH3_END) return "2026-09-15";
    return "2026-11-11";
  };
  const filteredOrders = orders.filter((o) => {
    if (ordersBatchTab === "workshop1") return editionOf(o) === "2026-04-16";
    if (ordersBatchTab === "workshop2") return editionOf(o) === "2026-06-30";
    if (ordersBatchTab === "workshop3") return editionOf(o) === "2026-09-15";
    if (ordersBatchTab === "workshop4") return editionOf(o) === "2026-11-11";
    if (ordersBatchTab === "workshop5") return editionOf(o) === "2027-01-27";
    return true;
  });
  const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.amount_total, 0) / 100;
  const totalOrders = filteredOrders.length;

  const NavBar = ({ children }: { children?: React.ReactNode }) => (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md shadow-xs border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <img src={logo} alt="Logo" width={48} height={48} className="h-12 w-12" />
        </Link>
        {children}
      </div>
    </nav>
  );

  if (authState === "loading" || authState === "checking") {
    return (
      <main className="min-h-screen bg-background">
        <NavBar />
        <div className="flex items-center justify-center pt-32">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </main>
    );
  }

  if (authState === "unauthenticated") {
    return (
      <main className="min-h-screen bg-background">
        <NavBar />
        <div className="flex items-center justify-center pt-32 px-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-display">Admin Login</CardTitle>
              <p className="text-muted-foreground mt-2">Sign in with your Google account to access the admin dashboard.</p>
            </CardHeader>
            <CardContent>
              <Button onClick={handleSignIn} className="w-full" size="lg">
                Sign in with Google
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  if (authState === "denied") {
    return (
      <main className="min-h-screen bg-background">
        <NavBar>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" />Sign Out
          </Button>
        </NavBar>
        <div className="flex items-center justify-center pt-32 px-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-xl text-destructive">Access Denied</CardTitle>
              <p className="text-muted-foreground mt-2">
                Your account ({session?.user.email}) is not authorized.
              </p>
            </CardHeader>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <NavBar>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground hidden sm:inline">{session?.user.email}</span>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" />Sign Out
          </Button>
        </div>
      </NavBar>

      <div className="max-w-6xl mx-auto px-4 pt-24 pb-8">
        <h1 className="font-display text-2xl font-bold mb-6">Admin Dashboard</h1>

        <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="orders">Masterclass Ticket Orders</TabsTrigger>
            <TabsTrigger value="survey">Surveys</TabsTrigger>
            <TabsTrigger value="newsletter">Waitlist</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <Tabs value={ordersBatchTab} onValueChange={setOrdersBatchTab} className="mb-6">
              <TabsList>
                <TabsTrigger value="workshop1">Edition 1 - 16.4.26</TabsTrigger>
                <TabsTrigger value="workshop2">Edition 2 - 30.6.26</TabsTrigger>
                <TabsTrigger value="workshop3">Edition 3 - 15.9.26</TabsTrigger>
                <TabsTrigger value="workshop4">Edition 4 - 11.11.26</TabsTrigger>
                <TabsTrigger value="workshop5">Edition 5 - 27.1.27</TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold font-display">CHF {totalRevenue.toLocaleString("de-CH", { minimumFractionDigits: 2 })}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
                  <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold font-display">{totalOrders}</p>
                </CardContent>
              </Card>
            </div>

            {ordersLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Company</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>VCF Ticket</TableHead>
                          <TableHead>Source</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredOrders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="whitespace-nowrap text-sm">
                              {new Date(order.created_at).toLocaleDateString("de-CH")}
                            </TableCell>
                            <TableCell>{order.contact_name ?? "—"}</TableCell>
                            <TableCell className="text-sm">{order.customer_email}</TableCell>
                            <TableCell>{order.customer_name ?? "—"}</TableCell>
                            <TableCell className="whitespace-nowrap font-medium">
                              CHF {(order.amount_total / 100).toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={order.free_vcf_ticket === "no" ? "outline" : order.free_vcf_ticket === "offered" ? "secondary" : "default"}>
                                {order.free_vcf_ticket}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {[order.utm_source, order.utm_medium, order.utm_campaign].filter(Boolean).join(" · ") || "—"}
                            </TableCell>
                            <TableCell>
                              <Badge variant={order.status === "completed" ? "default" : "outline"}>
                                {order.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                        {filteredOrders.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                              No orders yet.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="survey">
            <div className="space-y-4">
              <div className="max-w-xs">
                <Select value={surveyTab} onValueChange={setSurveyTab}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a survey" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prep">16.4.26 Masterclass Prep Survey</SelectItem>
                    <SelectItem value="masterclass-june30">30.6.26 Masterclass Prep Survey</SelectItem>
                    <SelectItem value="mc-aug28">28.08.26 Masterclass Prep Survey</SelectItem>
                    <SelectItem value="mc-nov11">11.11.26 Masterclass Prep Survey</SelectItem>
                    <SelectItem value="mc-sep15">15.09.26 Masterclass Prep Survey</SelectItem>
                    <SelectItem value="hsg-women">26.8.26 HSG Women Masterclass Prep Survey</SelectItem>
                    <SelectItem value="hsg-women-feedback">26.8.26 HSG Women Masterclass Feedback</SelectItem>
                    
                    <SelectItem value="feedback">Masterclass Feedback</SelectItem>
                    <SelectItem value="mc-evening-feedback">Masterclass Evening Feedback</SelectItem>
                    <SelectItem value="raiffeisen">Raiffeisen Prep Survey</SelectItem>
                    <SelectItem value="raiffeisen-feedback">Raiffeisen Feedback</SelectItem>
                    <SelectItem value="zugerberg">Zugerberg Prep Survey</SelectItem>
                    <SelectItem value="zugerberg-feedback">Zugerberg Feedback</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {surveyTab === "prep" && <SurveyAdmin />}
              {surveyTab === "masterclass-june30" && <MasterclassJune30SurveyAdmin />}
              {surveyTab === "mc-aug28" && <MasterclassAug28SurveyAdmin />}
              {surveyTab === "mc-nov11" && <MasterclassNov11SurveyAdmin />}
              {surveyTab === "mc-sep15" && <MasterclassSep15SurveyAdmin />}
              {surveyTab === "hsg-women" && <HsgWomenSurveyAdmin />}
              {surveyTab === "hsg-women-feedback" && <HsgWomenFeedbackAdmin />}
              
              {surveyTab === "feedback" && <FeedbackAdmin />}
              {surveyTab === "mc-evening-feedback" && <MasterclassEveningFeedbackAdmin />}
              {surveyTab === "raiffeisen" && <RaiffeisenSurveyAdmin />}
              {surveyTab === "raiffeisen-feedback" && <RaiffeisenFeedbackAdmin />}
              {surveyTab === "zugerberg" && <ZugerbergSurveyAdmin />}
              {surveyTab === "zugerberg-feedback" && <ZugerbergFeedbackAdmin />}
            </div>
          </TabsContent>

          <TabsContent value="newsletter">
            <NewsletterAdmin />
          </TabsContent>

          <TabsContent value="contact">
            <ContactAdmin />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
};

export default Admin;
