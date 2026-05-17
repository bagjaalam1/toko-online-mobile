import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as productsApi from '../api/products';
import { resolveImageUrl, toApiError } from '../api/client';
import { useCart } from '../context/CartContext';
import { colors, radius, spacing } from '../theme/colors';
import { formatIDR } from '../utils/format';
import PrimaryButton from '../components/PrimaryButton';
import type { Product, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

const FALLBACK_IMAGE =
  'https://placehold.co/800x800/E8F5F0/0F7B5A?text=No+Image';

export default function ProductDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  function handleAddToCart() {
    if (!product) return;
    addToCart(product, quantity);
    Alert.alert(
      'Berhasil ditambahkan',
      `${quantity} x ${product.nama} masuk ke keranjang.`,
      [
        { text: 'Lanjut Belanja', style: 'cancel' },
        { text: 'Lihat Keranjang', onPress: () => navigation.navigate('Cart') },
      ]
    );
  }

  useEffect(() => {
    (async () => {
      try {
        const data = await productsApi.getProductById(id);
        setProduct(data);
        navigation.setOptions({ title: data.nama });
      } catch (err) {
        setError(toApiError(err).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigation]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <Text style={styles.errorText}>{error ?? 'Produk tidak ditemukan'}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const imageUrl = resolveImageUrl(product.gambar) ?? FALLBACK_IMAGE;
  const totalPrice = product.harga * quantity;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <Image source={{ uri: imageUrl }} style={styles.hero} resizeMode="cover" />

        <View style={styles.content}>
          <Text style={styles.category}>{product.kategori}</Text>
          <Text style={styles.title}>{product.nama}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatIDR(product.harga)}</Text>
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>Stock Ready</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Deskripsi</Text>
          <Text style={styles.description}>{product.deskripsi}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Quantity</Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity((q) => q + 1)}>
              <Text style={styles.qtyBtnText}>＋</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatIDR(totalPrice)}</Text>
          </View>

          <PrimaryButton title="Tambah ke Keranjang" onPress={handleAddToCart} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  hero: {
    width: '100%',
    height: 320,
    backgroundColor: colors.primaryLight,
  },
  content: {
    padding: spacing.lg,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  price: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
  },
  stockBadge: {
    backgroundColor: '#D1FADF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  stockText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#027A48',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  qtyBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  qtyValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    minWidth: 30,
    textAlign: 'center',
  },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  totalLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
  },
  errorText: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
  backBtn: {
    padding: 10,
  },
  backText: {
    color: colors.primary,
    fontWeight: '700',
  },
});
