import React from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCart, type CartItem } from '../context/CartContext';
import { resolveImageUrl } from '../api/client';
import { colors, radius, spacing } from '../theme/colors';
import { formatIDR } from '../utils/format';
import PrimaryButton from '../components/PrimaryButton';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

const FALLBACK_IMAGE =
  'https://placehold.co/400x400/E8F5F0/0F7B5A?text=No+Image';

export default function CartScreen({ navigation }: Props) {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
  const total = getCartTotal();

  function handleCheckout() {
    Alert.alert(
      'Checkout',
      `Total pesanan: ${formatIDR(total)}\n\nPesanan berhasil diproses.`,
      [
        {
          text: 'OK',
          onPress: () => {
            clearCart();
            navigation.navigate('Products');
          },
        },
      ]
    );
  }

  function handleRemove(item: CartItem) {
    Alert.alert(
      'Hapus item',
      `Hapus ${item.nama} dari keranjang?`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => removeFromCart(item.product) },
      ]
    );
  }

  function renderItem({ item }: { item: CartItem }) {
    const imageUrl = resolveImageUrl(item.gambar) ?? FALLBACK_IMAGE;
    const subtotal = item.harga * item.quantity;

    return (
      <View style={styles.row}>
        <Image source={{ uri: imageUrl }} style={styles.thumb} resizeMode="cover" />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>{item.nama}</Text>
          <Text style={styles.price}>{formatIDR(item.harga)}</Text>

          <View style={styles.qtyAndRemove}>
            <View style={styles.qtyBox}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(item.product, item.quantity - 1)}
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{item.quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(item.product, item.quantity + 1)}
              >
                <Text style={styles.qtyBtnText}>＋</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => handleRemove(item)}>
              <Text style={styles.removeText}>Hapus</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.subtotalText}>Subtotal: {formatIDR(subtotal)}</Text>
        </View>
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Keranjang Kosong</Text>
          <Text style={styles.emptyDesc}>
            Belum ada produk di keranjang. Yuk mulai belanja.
          </Text>
          <PrimaryButton
            title="Lihat Produk"
            onPress={() => navigation.navigate('Products')}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total</Text>
          <Text style={styles.summaryValue}>{formatIDR(total)}</Text>
        </View>
        <PrimaryButton title="Checkout" onPress={handleCheckout} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  list: { padding: spacing.lg, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 90,
    height: 90,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  info: { flex: 1 },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 4,
  },
  qtyAndRemove: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  qtyValue: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 22,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  removeText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  subtotalText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
  separator: { height: spacing.md },
  summary: {
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  summaryLabel: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
  },
  emptyBox: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  emptyDesc: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
