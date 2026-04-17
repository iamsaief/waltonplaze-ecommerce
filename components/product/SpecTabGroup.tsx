"use client";

/**
 * SpecTabGroup Component
 *
 * Displays product details in tabbed format on PDP
 *
 * Tabs:
 * 1. Specifications (productAttributes)
 * 2. Detailed Information (detailedDescriptions)
 * 3. Warranty & Services (serviceAndDeliveries)
 * 4. Terms & Conditions (deliveries)
 */

import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, FileText, Shield, AlertCircle } from "lucide-react";
import type { Product, ProductAttribute } from "@/lib/graphql/types";

interface SpecTabGroupProps {
  product: Product;
}

export const SpecTabGroup = React.memo(function SpecTabGroup({ product }: SpecTabGroupProps) {
  const [activeTab, setActiveTab] = useState<string>("specs");

  const hasSpecs = product.productAttributes && product.productAttributes.length > 0;
  const hasDetailed = product.detailedDescriptions && product.detailedDescriptions.length > 0;
  const hasWarranty = product.serviceAndDeliveries && product.serviceAndDeliveries.length > 0;
  const hasTerms = product.deliveries && product.deliveries.length > 0;

  // If no tabs have content, show empty state
  if (!hasSpecs && !hasDetailed && !hasWarranty && !hasTerms) {
    return (
      <div className="flex items-center gap-3 p-6 bg-secondary rounded-lg text-muted-foreground">
        <AlertCircle className="w-5 h-5" />
        <p>No additional product information available</p>
      </div>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full h-auto grid-cols-2 sm:grid-cols-4 gap-2 bg-secondary p-1 rounded-lg">
        {hasSpecs && (
          <TabsTrigger value="specs" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            <span className="hidden sm:inline">Specifications</span>
            <span className="sm:hidden">Specs</span>
          </TabsTrigger>
        )}

        {hasDetailed && (
          <TabsTrigger value="detailed" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Details</span>
            <span className="sm:hidden">Info</span>
          </TabsTrigger>
        )}

        {hasWarranty && (
          <TabsTrigger value="warranty" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span className="hidden sm:inline">Warranty</span>
            <span className="sm:hidden">W/S</span>
          </TabsTrigger>
        )}

        {hasTerms && (
          <TabsTrigger value="terms" className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Terms</span>
            <span className="sm:hidden">T&C</span>
          </TabsTrigger>
        )}
      </TabsList>

      {/* Specifications Tab */}
      {hasSpecs && (
        <TabsContent value="specs" className="mt-6 space-y-4">
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            {product.productAttributes!.map((attr: ProductAttribute, index: number) => (
              <div
                key={index}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 ${
                  index !== product.productAttributes!.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <span className="font-medium text-foreground min-w-40 capitalize">{attr.enLabel}</span>
                <span className="text-muted-foreground text-sm">
                  {attr.values?.map((v) => v.enName).join(", ") || "N/A"}
                </span>
              </div>
            ))}
          </div>
        </TabsContent>
      )}

      {/* Detailed Information Tab */}
      {hasDetailed && (
        <TabsContent value="detailed" className="mt-6">
          <div className="bg-card rounded-lg border border-border p-6 space-y-4">
            {product.detailedDescriptions!.map((description: ProductAttribute, index: number) => (
              <div key={index}>
                <h3 className="font-semibold text-foreground mb-2 capitalize">{description.enLabel}</h3>
                <div className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {description.values?.map((item: { enName: string }, i: number) => (
                    <div key={i} dangerouslySetInnerHTML={{ __html: item.enName }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      )}

      {/* Warranty & Services Tab */}
      {hasWarranty && (
        <TabsContent value="warranty" className="mt-6">
          <div className="space-y-4">
            {product.serviceAndDeliveries!.map((service: ProductAttribute, index: number) => (
              <div key={index}>
                <h3 className="font-semibold text-foreground capitalize mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-accent" />
                  {service.enLabel}
                </h3>
                <div className="list-disc list-inside space-y-1 ml-4 text-sm text-muted-foreground">
                  {service.values?.map((item: { enName: string }, i: number) => (
                    <div key={i} dangerouslySetInnerHTML={{ __html: item.enName }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      )}

      {/* Terms & Conditions Tab */}
      {hasTerms && (
        <TabsContent value="terms" className="mt-6">
          <div className="bg-card rounded-lg border border-border p-6 space-y-4">
            {product.deliveries!.map((term: ProductAttribute, index: number) => (
              <div key={index}>
                <h3 className="font-semibold text-foreground mb-2">{term.enLabel}</h3>
                <div className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {term.values?.map((item: { enName: string }, i: number) => (
                    <div key={i} dangerouslySetInnerHTML={{ __html: item.enName }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      )}
    </Tabs>
  );
});

SpecTabGroup.displayName = "SpecTabGroup";
